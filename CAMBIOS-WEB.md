# CAMBIOS-WEB

Registro diario de optimizaciones de casetech.es (Paco con Alex, bajo MASHA).

## 2026-12-04
Dato que lo justifica: muy pocos datos (46 visitas desde el 3/12, <100/semana) → solo cambios de bajo riesgo (SEO técnico y estabilidad de carga). El banner genera el 100 % de los contactos; no se toca. Pérdida fuerte entre portada y sección "Origen" (92 % → 42 %), pendiente de medir cuando haya volumen.

1. **Meta description, hreflang y Open Graph/Twitter**: descripción con "baúl de aluminio para moto", "luces de seguridad" y "panel solar", sin "más seguro", con la frase CE y RoHS y la invitación a recibir información; hreflang es / es-419 / x-default; og:site_name, og:locale:alternate y etiquetas Twitter completas. Motivo: alcance España + LATAM y mejor vista previa al compartir.
2. **Datos estructurados + sitemap**: JSON-LD con WebSite, Organization (contactPoint info@casetech.es) y Product enlazados; lastmod del sitemap a 2026-12-04. Motivo: ayudar a los buscadores a entender la ficha del producto.
3. **Dimensiones width/height en imágenes**: evita saltos de diseño (CLS) al cargar; el CSS ya fija el tamaño visual. Además se corrige "de el baúl" → "del baúl" en un texto alternativo.
