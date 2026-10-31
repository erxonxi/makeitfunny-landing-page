# makeitfunny.es

Web de **Make It Funny** (DJ y producción · Tekno / AcidCore · Barcelona).
Next.js 15 (App Router) + contenido desde el CMS en Strapi ([makeitfunny-cms](https://github.com/erxonxi/makeitfunny-cms)).

## Páginas

| Ruta        | Qué es                                                                                          |
| ----------- | ----------------------------------------------------------------------------------------------- |
| `/`         | La web: smiley en WebGL, estudio acid (Tone.js), música, bio, fotos, fechas, press kit, booking |
| `/presskit` | Press kit (EPK) en A4, listo para imprimir o guardar como PDF                                   |
| `/links`    | Link in bio para Instagram                                                                      |

Las URLs antiguas (`/music`, `/bio`, `/events`, `/contact`) redirigen a su sección de la home.

## Easter egg: «Dale al acid»

El botón de la portada (o escribir `acid` en cualquier parte) abre un estudio a pantalla completa con una **303** y una **909** sintetizadas con Tone.js, sin samples. Arranca un loop de 16 pasos que cualquiera puede editar: notas, acentos y slides en la 303; bombo, caja, palmas, charles y ride en la 909; ruedas de filtro, resonancia, drive, delay, tempo y shuffle.

- **Compartir** copia un enlace `/#acid=…` con el patrón entero; quien lo abre ve el estudio con ese loop.
- El navegador recuerda el último patrón. Al cerrar el estudio la música sigue, con un mini reproductor abajo a la derecha.
- En el móvil en vertical (menos de 600 px) se ven 8 pasos a la vez. Debajo del transporte hay dos mitades, 1–8 y 9–16, cada una con sus 8 luces: la luz que corre por las 16 es el cabezal, así que siempre se ve por dónde va el loop. Se cambia de mitad tocándola o deslizando el dedo a los lados sobre los pasos; no cambia sola, porque a 140 BPM cada mitad dura menos de un segundo. Las ruedas van plegadas tras «Gira las ruedas», para que el scroll no las mueva, y con el dedo se giran deslizando a los lados.
- En móviles en horizontal, tablets y escritorio se ven los 16 pasos; con el dedo, más altos que con ratón.
- Tone.js y el estudio solo se descargan al pulsar el botón.
- El código está en `src/components/fx/studio/`: `pattern.ts` (datos, presets y formato del enlace), `rig.ts` (el sonido), `store.ts` (estado) y `Studio.tsx` (la interfaz).

## Desarrollo

Requiere Node 22.

```bash
cp .env.example .env.local   # y rellena los valores
yarn install
yarn dev
```

Sin `NEXT_PUBLIC_CMS_API_URL` la web arranca con contenido de ejemplo, útil para tocar el diseño sin CMS.

Otros comandos: `yarn build`, `yarn lint`, `yarn format`.

## Contenido y CMS

Todo el texto editable vive en Strapi:

- **Profile** (single type): tagline, lema, bio ES/EN, trayectoria, email de booking, redes, fotos (retrato, galería, portada del press kit), PDF del press kit y rider. Si un campo está vacío se usa el texto por defecto de `src/lib/content/defaults.ts`.
- La bio del press kit (`presskit_bio_*`) es opcional: si está vacía, el press kit usa la bio de la web del CMS, y si esa también lo está, el texto por defecto del press kit.
- **Tracks**, **Sets**, **Events** y **Pre-save tracks**: las colecciones de siempre.

Los textos admiten `**negrita**`, `*cursiva*` y una línea en blanco para separar párrafos.

La carga y el mapeo están en `src/lib/content/load.ts`. Las páginas se generan estáticas y se refrescan:

1. **Al momento**, cuando Strapi llama al webhook `POST /api/revalidate` (ver abajo).
2. **Cada 5 minutos** como red de seguridad.

Si el CMS falla, nunca se publica una web vacía ni un error:

- El webhook lee el CMS antes de refrescar nada. Si no responde, contesta `503` y la web se queda como estaba.
- Si el CMS cae justo después de un refresco, las páginas se generan con los últimos datos buenos que tiene el servidor.
- Cada petición al CMS espera como mucho 10 segundos.

## Variables de entorno

| Variable                  | Cuándo                | Para qué                                               |
| ------------------------- | --------------------- | ------------------------------------------------------ |
| `NEXT_PUBLIC_CMS_API_URL` | build                 | URL de Strapi, sin `/api`                              |
| `CMS_API_TOKEN`           | build **y** ejecución | Token de API de Strapi (basta con uno de solo lectura) |
| `REVALIDATE_SECRET`       | ejecución             | Secreto compartido con el webhook de Strapi            |

## Webhook de Strapi

En Strapi → _Settings → Webhooks → Create new webhook_:

- **URL**: `https://makeitfunny.es/api/revalidate`
- **Headers**: `Authorization` = `Bearer <REVALIDATE_SECRET>`
- **Events**: todos los de _Entry_ y _Media_

Responde `200` si ha refrescado, `401` si el secreto no coincide y `503` si el CMS no responde (no se toca nada). Para probarlo a mano:

```bash
curl -X POST https://makeitfunny.es/api/revalidate -H "Authorization: Bearer $REVALIDATE_SECRET"
```

## Docker

```bash
docker build \
  --build-arg NEXT_PUBLIC_CMS_API_URL=https://cms.makeitfunny.es \
  --secret id=cms_api_token,env=CMS_API_TOKEN \
  -t makeitfunny-web .

docker run -p 3000:3000 \
  -e CMS_API_TOKEN -e REVALIDATE_SECRET \
  makeitfunny-web
```

El token entra en el build como _secret_ de BuildKit (no queda en la imagen) y se vuelve a pasar en ejecución.

## Press kit en PDF

El botón "No pulses esto" descarga el PDF subido en el Profile del CMS o, si no hay, `public/presskit-make-it-funny.pdf`.
Para generar uno actualizado: abre `/presskit` en Chrome → _Imprimir / guardar PDF_ (A4, márgenes: ninguno, con gráficos de fondo) y súbelo al Profile.
