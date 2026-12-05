# Migración de Cloudflare a Netlify + Supabase (todo gratuito)

Objetivo: que casetech.es abra siempre en España (el bloqueo de LaLiga afecta a las IP de Cloudflare).

## Piezas
- **Netlify (plan gratuito)**: publica los archivos de la web y ejecuta `netlify/functions/form.mjs` (`/api/form`) y `ev.mjs` (`/api/e`). Despliega solo en cada push a la rama conectada. Lee `_headers`.
- **Supabase (plan gratuito)**: base de datos con las tablas `ev` y `forms` (`supabase/schema.sql`).
- **Aviso por correo**: Resend (gratuito) si existe `RESEND_API_KEY`; si no, FormSubmit como hasta ahora.

## Variables de entorno en Netlify (Site configuration > Environment variables)
- `SUPABASE_URL` (Project Settings > API > Project URL)
- `SUPABASE_SERVICE_KEY` (Project Settings > API > service_role). Secreta: nunca en el repositorio.
- `RESEND_API_KEY` (opcional), `MAIL_FROM` (opcional), `MAIL_TO` (opcional, por defecto info@casetech.es)

## Pasos
1. Supabase: crear proyecto (región UE), ejecutar `supabase/schema.sql` y después el SQL de importación de contactos.
2. Netlify: Add new site > Import from Git > jaumejulia76/casetech-web, rama `migracion-netlify` (publish directory `.`). Añadir las variables y desplegar.
3. Probar en la dirección `*.netlify.app`: la web carga, el banner abre, un envío de prueba aparece en la tabla `forms`, y `ev` recibe eventos.
4. Probar durante un partido (hayahora.futbol) que la dirección de Netlify abre desde la operadora de Jaume.
5. Solo entonces: cambiar el DNS de casetech.es y www a Netlify (Cloudflare en modo "solo DNS", sin proxy) y pasar la rama de producción a `main`.
6. Marcha atrás: volver a poner los registros de Cloudflare Workers; los datos nuevos están en Supabase.

## Qué cambia respecto a Cloudflare
- Geolocalización (país y ciudad) desde Netlify en lugar de Cloudflare.
- El código antiguo (`src/index.js`, `wrangler.jsonc`) se conserva hasta completar el cambio.

## Nota (6 dic)
Las variables `SUPABASE_URL` (con `https://` y `.supabase.co`) y `SUPABASE_SERVICE_KEY` (clave secreta completa) deben estar bien escritas; el diagnóstico temporal `/api/form?diag=1` lo comprueba sin mostrar claves.
