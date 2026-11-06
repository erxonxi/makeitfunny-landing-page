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

El CMS (makeitfunny-cms, Strapi) va primero: lo que está en el CMS manda. Si un campo llega vacío, la web usa el texto de `src/lib/content/defaults.ts`. Sin `NEXT_PUBLIC_CMS_API_URL` la web arranca solo con los defaults.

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
