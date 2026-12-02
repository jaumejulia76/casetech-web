# CASETECH · casetech.es — Guía de migración y publicación automática

Web estática (HTML + CSS, sin proceso de compilación). Se publica tal cual.

## Flujo final (automático)
1. Se edita la web (aquí con Claude) y se guarda en GitHub (rama `main`).
2. Cloudflare Pages detecta el cambio y publica en ~1 minuto. Sin subir archivos a mano.
3. Cada rama o cambio genera además una vista previa privada para revisar antes de publicar.

## Ajustes de Cloudflare Pages
- Framework preset: **None**
- Build command: *(vacío)*
- Build output directory: **/**  (raíz del repositorio)
- Production branch: `main`

## Pasos (los hace el titular, una sola vez)
1. Crear cuenta gratuita en Cloudflare y otra en GitHub (si no existe) con el correo corporativo.
2. En claude.ai → Ajustes → Conectores, conectar GitHub para que Claude pueda subir los cambios.
3. Crear el repositorio privado `casetech-web` y subir este contenido.
4. Cloudflare → Workers & Pages → Create → Pages → Connect to Git → elegir `casetech-web` con los ajustes de arriba.
5. **Antes de tocar el dominio**: en IONOS, copiar TODOS los registros DNS actuales (MX, SPF/TXT, DKIM, DMARC, autodiscover…).
6. En Cloudflare, añadir `casetech.es`; Cloudflare importará los registros. Comprobar que MX/SPF/DKIM son idénticos a IONOS.
7. En IONOS cambiar los *nameservers* por los que indique Cloudflare. El correo (info@, Jaume, Antonio Palma, Antonio Varo…) sigue en IONOS; no se cancela nada.
8. Pages → Custom domains: añadir `www.casetech.es` (principal) y `casetech.es` (redirige a www).
9. Probar: web, un correo enviado/recibido a info@casetech.es y un envío del formulario.

## Después de publicar
- Formularios (FormSubmit): el primer envío manda un correo de activación a info@casetech.es; hay que confirmarlo una vez.
- Search Console: añadir `https://www.casetech.es/` y enviar `sitemap.xml`.
- Pendientes: enlace Instagram de SICUR, conexión con la oficina virtual, desenfocar matrícula/caras si procede.

## Reversión
Si algo falla, volver a poner en IONOS los nameservers originales: la web antigua y el correo siguen intactos.
