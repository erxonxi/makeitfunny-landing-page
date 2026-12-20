# Project profile

- Stage: live
- Architecture: plain
- Verify: `yarn lint` · CI: `yarn lint && yarn build` (lo que ejecuta `.github/workflows/ci.yml` tras `yarn install --frozen-lockfile`)
- Run: `yarn dev` · ready when `http://localhost:3000/` responde 200 con la home (sin credenciales: usa `src/lib/content/defaults.ts`)
- Observe: producción en Dokploy, app «Landing Page» (`make-it-funny-landing-page-oqsucj`), logs del contenedor; Loki (datasource `loki`) sin verificar. Local: los logs de `yarn dev` en stdout; una petición: `curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/`.
- Decisions: owners textos, diseño, animaciones, estructura, datos y seguridad → Rubén (`docs/product-limits.md`) · ask in: el informe a Desarrollo · may publish: branch, PR del encargo (sin fusionar sin el sí de Rubén)
- PR Artifacts: github (gh pr-artifact)

# Useful commands

```bash
yarn install --frozen-lockfile   # dependencias
yarn dev                         # http://localhost:3000
yarn lint
yarn build && yarn start         # vista previa de producción
yarn format                      # Prettier sobre el repo
```

No hay tests automáticos: la verificación es `yarn lint` y `yarn build`. Smoke tras desplegar: `/`, `/links`, `/presskit`.

# Architecture

- Node 22 (Yarn Classic, lockfile v1). Next.js 15 con App Router, React 19 y TypeScript; páginas estáticas revalidadas cada 5 minutos.
- Tone.js sintetiza el estudio 303/909 y GSAP anima la web.
- Código: `src/app` (rutas y `api/revalidate`), `src/components` (`fx`, `site`) y `src/lib` (`cms`, `content`).
- Sin base de datos ni features con backend: el contenido viene de Strapi o de `src/lib/content/defaults.ts`.

### plain

- Funciones antes que clases (`src/main`, `src/<thing>`); pasa E/S, reloj y manejadores de BD como argumentos.
- Literales de test en línea; tests de comportamiento sobre funciones o comandos; sin capas, puertos ni builders salvo que se justifiquen.

# Documentation

- `README.md`: onboarding, rutas, Strapi, Docker y PDF del press kit.
- `docs/cms-contract.md`: cómo se mapea el CMS, defaults, webhook y nombres de variables de entorno.
- `docs/product-limits.md`: qué no tocar sin encargo (textos, diseño, estroboscopio, estudio).

No leas todo `docs/` al empezar: abre solo lo que toque tu tarea.

# Working

- Textos, diseño, animaciones, estructura, `fx/Party`, shader o estudio: lee `docs/product-limits.md` antes de tocar.
- `src/lib/content`, `src/lib/cms` o el webhook: lee `docs/cms-contract.md`; caché y revalidación con `forjar-data-and-integration`.
- Componentes, estado, estilos o accesibilidad: `forjar-frontend`. Nombres y refactors: `forjar-clean-code`.
- Cambio en varios módulos o que necesite decisión de Rubén: `forjar-plan`, y `forjar-implement` por fase.
- Antes de presentar un cambio: `forjar-evaluate`. Riesgo alto si toca el webhook, el token o los datos del CMS.
- Una corrección repetida que sea una convención: `forjar-rule`. Arquitectura o patrón nuevo: `forjar-architecture`.
