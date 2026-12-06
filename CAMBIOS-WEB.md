# CAMBIOS-WEB

Registro diario de optimizaciones de casetech.es (Paco con Alex, bajo MASHA).

## 2026-12-04
Dato que lo justifica: muy pocos datos (46 visitas desde el 3/12, <100/semana) → solo cambios de bajo riesgo (SEO técnico y estabilidad de carga). El banner genera el 100 % de los contactos; no se toca. Pérdida fuerte entre portada y sección "Origen" (92 % → 42 %), pendiente de medir cuando haya volumen.

1. **Meta description, hreflang y Open Graph/Twitter**: descripción con "baúl de aluminio para moto", "luces de seguridad" y "panel solar", sin "más seguro", con la frase CE y RoHS y la invitación a recibir información; hreflang es / es-419 / x-default; og:site_name, og:locale:alternate y etiquetas Twitter completas. Motivo: alcance España + LATAM y mejor vista previa al compartir.
2. **Datos estructurados + sitemap**: JSON-LD con WebSite, Organization (contactPoint info@casetech.es) y Product enlazados; lastmod del sitemap a 2026-12-04. Motivo: ayudar a los buscadores a entender la ficha del producto.
3. **Dimensiones width/height en imágenes**: evita saltos de diseño (CLS) al cargar; el CSS ya fija el tamaño visual. Además se corrige "de el baúl" → "del baúl" en un texto alternativo.

## 2026-12-05
Dato que lo justifica: 48 visitas en 2 días de medición (<100/semana, sin conclusiones fuertes) → solo cambio de bajo riesgo en velocidad. 67 % de las visitas son móvil y `maleta-apagada.png` pesa 2,3 MB y se pedía con prioridad normal dos veces (banner y simulador, ambos fuera de la primera pantalla), compitiendo con el póster de portada.

1. **Prioridad baja y decodificación asíncrona en las dos imágenes `maleta-apagada.png`** (`fetchpriority="low" decoding="async"`): la portada carga antes en móvil (mejor LCP). No cambia el aspecto ni el banner. Reversible quitando los dos atributos.
2. **Sitemap**: lastmod de la portada a 2026-12-05.

Pendiente: no se pudo verificar en vivo desde esta sesión (el proxy de salida bloquea casetech.es). Revisar manualmente que https://www.casetech.es/ responde.

## 2026-12-06 · Migración de Cloudflare a Netlify + Supabase (gratuito)
Motivo: el bloqueo de LaLiga a las IP de Cloudflare impide abrir casetech.es en España durante los partidos (0 visitas el 5/12). Dato: el medidor registró 48 visitas en 2 días y 0 el sábado 5/12.
- Funciones `/api/form` y `/api/e` en `netlify/functions` (guardan en Supabase; geolocalización de Netlify); `netlify.toml`; esquema en `supabase/`.
- Formulario y medidor probados OK en casetech-web-dkqg.netlify.app (6/12).
- Pendiente: comprobar el acceso en un partido, añadir el dominio en Netlify y cambiar el DNS (con OK de Jaume). Cloudflare sigue sirviendo casetech.es hasta entonces.
- Marcha atrás: restaurar los dominios del Worker `casetech-web` en Cloudflare.
- Las rutinas de informes leen ahora de Supabase en lugar de D1 (pendiente de adaptar cuando haya acceso de lectura).

## 2026-12-06 · D1 sigue siendo la base de las rutinas
Las funciones de Netlify escriben en D1 (API REST de Cloudflare, variable `CF_API_TOKEN`) para que los informes, Marisa y el resto de rutinas de la Oficina Virtual sigan leyendo la misma base. Supabase queda como copia y como respaldo si D1 falla. Sin `CF_API_TOKEN` todo se guarda solo en Supabase.

## 2026-12-06 · SEO máximo (un solo despliegue)
- Nuevas páginas indexables: /bau-aluminio-moto/, /tundra-work/, /preguntas-frecuentes/ (FAQPage JSON-LD, BreadcrumbList, canonical y hreflang es/es-419).
- Enlaces internos en el pie de index; sameAs (Instagram, LinkedIn) en Organization; sitemap actualizado; llms.txt añadido.
- No se tocan páginas legales, /api/*, src ni wrangler.
