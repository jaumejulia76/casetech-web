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

## 2026-12-06 · Mejoras de la auditoría competitiva (7,6/10 → objetivo 8,5)
Dato que lo justifica: auditoría del 06/12 (atractivo 8,4 · funcionalidad 7,2 · SEO 6,8). Decisión de Jaume: el banner era demasiado invasivo.
1. **Banner**: solo aparece tras 30 s de lectura con la pestaña visible o al llegar a la entrevista (#noticias). Se quitan los disparos a 9 s, 16 s, 30 % de scroll e intención de salida. Se mantienen el botón flotante, «Ya estoy registrado» y el no molestar si ya vio Contacto. Vigilar en las rutinas si bajan los contactos del banner.
2. **Portada**: línea visible «Topcase tecnológica para motocicletas»; bloque «¿Me sirve?» (compatibilidad: la moto pasa al formulario dentro de «mensaje», sin cambiar la base de datos); bloque «Cómo conseguir TUNDRA» (particulares → distribuidores, flotas → demostración y propuesta, tiendas → red); tarjetas enlazan a sus páginas.
3. **Vocabulario de luces**: «luces blancas de servicio» en todo el sitio; corregido el alt que llamaba ámbar a la luz de servicio.
4. **SEO**: slug /bau-aluminio-moto/ → /baul-aluminio-moto/ con 301 (`_redirects`); ficha de producto completa (ficha técnica, luces, SOS, energía, montaje, cómo conseguirla); TUNDRA Work ampliado (usos, aportación, proceso de 5 pasos, Service JSON-LD); FAQ de 9 a 14 preguntas; /noticias/ con artículos propios de la entrevista de Motontos, SICUR Madrid 2026 y Adventure Experience Barcelona (Article JSON-LD); sitemap y llms.txt actualizados.
5. **Subpáginas** con la misma cabecera, pie y estilo azul que la portada (antes enlaces ámbar). Los botones llevan `?perfil=` y la portada preselecciona el perfil del formulario.
Pendiente: validar con Jaume los textos de montaje («parrilla o placa de anclaje»), venta por distribuidores y proceso de demostración; medir en Search Console y PageSpeed; las subpáginas aún no envían eventos al medidor.

## 2026-12-06 · Asesoramiento premium y fotos de eventos
- Los bloques «¿Me sirve?» y «Cómo conseguir TUNDRA» pasan a un único bloque «Asesoramiento»: comprobación de compatibilidad a la izquierda y 4 desplegables (validación técnica, particular, programa TUNDRA Work, red de distribución). Petición de Jaume: más apariencia premium y profesional.
- Fotos de SICUR y Adventure Experience en horizontal (16:10). Antes, el atributo height las forzaba en vertical y las recortaba.

## 2026-12-06 · Cabecera de TUNDRA Work con imágenes alternas
- La foto de fondo de SICUR se sustituye por dos imágenes de Jaume (operativo policial nocturno y vigilante de seguridad), que se alternan cada 3 s con fundido. Optimizadas a JPG (280 y 360 KB). Sin rotación si el usuario prefiere menos movimiento.
- Arreglo: con la hoja de estilos antigua en caché, las dos imágenes se veían superpuestas. El carrusel lleva ahora su estilo dentro de la página y todas las páginas cargan `styles.css?v=20261206c`, para que el navegador descargue la versión nueva.

## 2026-12-16 · Correcciones de Search Console, sin cinta en portada y Resend en el Worker
- Fuera la cinta animada de letras pequeñas bajo el vídeo (petición de Jaume: «muy de IA»).
- Search Console: sitemap sin las páginas legales con noindex; TUNDRA como `Thing` en lugar de `Product` (sin precio ni opiniones). Al lanzar con precio, volver a `Product` con `offers`.
- `src/index.js`: aviso de formularios por Resend si existe el secreto `RESEND_API_KEY` en el Worker; formsubmit queda de respaldo. Sin la clave, todo funciona igual que antes.
- Alojamiento: Cloudflare Worker desde el 10/12 (Netlify pausó el sitio por créditos).

## 2026-12-16 · Avisos de formularios: vuelve el envío desde el navegador
- Hasta el 3/12 el navegador del visitante enviaba el aviso a FormSubmit (info@casetech.es) y funcionaba. El 3/12 pasó a enviarlo el servidor, y FormSubmit lo bloquea (429 en Cloudflare, 403 en Netlify): ningún contacto desde entonces recibió aviso.
- Ahora: `/api/form` guarda en D1 y devuelve el id; el navegador envía el aviso a FormSubmit y comunica el resultado a `/api/mail`, que actualiza `mail_ok`/`mail_info`.
- Si algún día se guarda el secreto `RESEND_API_KEY` en el Worker, el servidor envía por Resend y el navegador ya no usa FormSubmit (opcional, no hace falta).

## 2026-12-16 · Fuera los títulos pequeños en azul (eyebrows)
- Quitados los rótulos «01 — El origen», «02 — Visibilidad», etc., y los demás rótulos pequeños en mayúsculas, en todas las páginas. Petición de Jaume: no aportan SEO (eran párrafos, no títulos) y dan aspecto de web hecha por IA. Los H1/H2 no cambian.

## 2026-12-16 · Fuera los rótulos tipo «consola»
- Simulador: quitado «SIMULADOR»; «TUNDRA · 56 L» a la derecha y un poco más arriba.
- Asesoramiento: sin números 01-04 ni rótulos pequeños; títulos claros («Motoristas particulares», «Empresas, flotas y organismos públicos», «Tiendas y distribuidores»).
- Tarjetas de profesionales sin 01-03; quitado «Desliza» del vídeo; etiquetas de noticias y de la comprobación de compatibilidad en letra normal.

## 2026-12-16 · Banner sin la etiqueta «Firma lumínica»
- Quitada la etiqueta azul pequeña «Firma lumínica» bajo la imagen del baúl en el banner de captación.

## 2026-12-17 · Enlace directo al simulador
- `https://www.casetech.es/#simulador` (y `/#luces`) abre la web justo en el simulador, sin que lo tape la cabecera. Para redes sociales.

## 2026-12-24 · FormSubmit activado con alias
- El 24/12 FormSubmit pidió activar el formulario de https://casetech.es/ (correo a info@). La web usa ahora el alias de FormSubmit en lugar de la dirección, para no exponer el correo en el código.
- El navegador anota en D1 «enviando a FormSubmit» nada más mandar el aviso, aunque el visitante cierre la página antes de la respuesta.
