# AGENTS.md

Hechos del repo para agentes. La política de entrega vive en las guidelines, no aquí.

## Stack y comandos

Next.js 15 (App Router), React 19, TypeScript, Tone.js, GSAP. Node 22.

```bash
yarn install --frozen-lockfile
yarn lint
yarn build
```

`yarn.lock` y `package-lock.json` se mantienen en paralelo: si cambia una dependencia, actualiza los dos.

## Límites de producto

- Los textos, el diseño, las animaciones y la estructura de la web son de Rubén. No los cambies sin encargo explícito.
- Estroboscopio: máximo 3 destellos por segundo (ver `src/components/fx/Party.tsx` y `shader.ts`).
- El estudio 303/909 (`src/components/fx/studio/`) tiene que funcionar en pantallas táctiles y con el audio de iOS. No los rompas.

## Contrato con el CMS

El CMS (makeitfunny-cms, Strapi) va primero: lo que está en el CMS manda. El mapeo está en `src/lib/content/load.ts`:

- Perfil: si un campo de texto, imagen o galería llega vacío, la web usa el valor de `src/lib/content/defaults.ts`. Si el Perfil no existe (404) o el token no puede leerlo (403), usa todos los defaults.
- Rider: un elemento solo cuenta si tiene `label_es` y `body_es`; los demás se descartan. Si no queda ninguno, se usa el rider completo de `defaults.ts`. Las traducciones `label_en` y `body_en` son opcionales por elemento: si faltan, el elemento se muestra solo en español, sin sustituirlo por defaults.
- Bio del press kit: `presskit_*` vacío usa primero la bio de la web del CMS (`bio_*`) y solo después `defaults.ts`.
- Tracks, sets, eventos y pre-saves no tienen defaults: con el CMS configurado, una lista vacía se muestra vacía y los elementos sin los campos obligatorios (por ejemplo, título) se descartan.
- Si el CMS falla, la web sirve los últimos datos buenos; sin ellos (por ejemplo, durante el build) falla en vez de usar defaults.
- Sin `NEXT_PUBLIC_CMS_API_URL` la web arranca solo con los defaults y los tracks y sets de ejemplo de `defaults.ts`, sin eventos ni pre-saves.

## Variables de entorno

| Variable                  | Secreta | Cuándo            |
| ------------------------- | ------- | ----------------- |
| `NEXT_PUBLIC_CMS_API_URL` | no      | build             |
| `CMS_API_TOKEN`           | sí      | build y ejecución |
| `REVALIDATE_SECRET`       | sí      | ejecución         |

CI no usa ninguna: `yarn build` funciona con los defaults.

## Despliegue

Dokploy hace autodeploy en `main` solo si cambian `src/` o `public/`. Cualquier otro cambio (Dockerfile, dependencias, configuración) necesita Deploy manual.

## Smoke

Rutas a comprobar tras un despliegue: `/`, `/links`, `/presskit`.
