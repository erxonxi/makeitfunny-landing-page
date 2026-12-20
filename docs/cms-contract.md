# Contrato con el CMS

El CMS (Strapi) va primero: lo que está en el CMS manda. El mapeo está en `src/lib/content/load.ts`:

- Perfil: si un campo de texto, imagen o galería llega vacío, la web usa el valor de `src/lib/content/defaults.ts`. Si el Perfil no existe (404) o el token no puede leerlo (403), usa todos los defaults.
- Rider: un elemento solo cuenta si tiene `label_es` y `body_es`; los demás se descartan. Si no queda ninguno, se usa el rider completo de `defaults.ts`. Las traducciones `label_en` y `body_en` son opcionales por elemento: si faltan, el elemento se muestra solo en español, sin sustituirlo por defaults.
- Bio del press kit: `presskit_*` vacío usa primero la bio de la web del CMS (`bio_*`) y solo después `defaults.ts`.
- Tracks, sets, eventos y pre-saves no tienen defaults: con el CMS configurado, una lista vacía se muestra vacía y los elementos sin los campos obligatorios (por ejemplo, título) se descartan.
- Si el CMS falla, la web sirve los últimos datos buenos; sin ellos (por ejemplo, durante el build) falla en vez de usar defaults.
- Sin `NEXT_PUBLIC_CMS_API_URL` la web arranca solo con los defaults y los tracks y sets de ejemplo de `defaults.ts`, sin eventos ni pre-saves.

## Webhook de refresco

Strapi llama a `POST /api/revalidate` (`src/app/api/revalidate/route.ts`) con `Authorization: Bearer <REVALIDATE_SECRET>`. La ruta lee el CMS antes de invalidar la caché.

## Variables de entorno

Solo nombres aquí; los valores nunca van en el repo. Lista completa en `.env.example`.

| Variable                           | Cuándo          | Uso                                                                                                                   |
| ---------------------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_CMS_API_URL`          | build           | URL base de Strapi, sin `/api`                                                                                        |
| `CMS_API_TOKEN`                    | build y runtime | token de solo lectura; en Docker va como secreto de BuildKit (`--secret id=cms_api_token`), nunca dentro de la imagen |
| `REVALIDATE_SECRET`                | runtime         | secreto compartido del webhook                                                                                        |
| `NEXT_PUBLIC_ANALYTICS_URL`        | build, opcional | script de analítica                                                                                                   |
| `NEXT_PUBLIC_ANALYTICS_WEBSITE_ID` | build, opcional | identificador del sitio para la analítica                                                                             |
