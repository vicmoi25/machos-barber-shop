# Macho's Barber Shop — sitio web

Landing page de **Macho's Barber Shop**, barbería en Calle Berlín 413, Miraflores (Lima).
Sitio estático (HTML + CSS + JS, sin dependencias): se abre directamente `index.html` o se sirve desde cualquier hosting estático.

## Qué incluye
- Diseño mobile-first en negro carbón (`#121212`) con acentos dorados (`#C59D5F`), Playfair Display + Inter.
- Reserva en 3 pasos (servicio → barbero/día/hora → confirmar) que abre WhatsApp con el mensaje prellenado.
- Carta de servicios y precios, lookbook tipo Instagram, reseñas de Google, mapa, horarios y métodos de pago.
- Botón ES / EN, datos estructurados `HairSalon` (SEO local) e imágenes WebP optimizadas.

## Dónde editar
| Qué | Dónde |
|---|---|
| Precios y servicios | `index.html`, bloque marcado con el comentario `PRECIOS` |
| WhatsApp, barberos, horario, video del hero, reseñas en vivo | `assets/js/main.js` → objeto `CONFIG` |
| Textos en inglés | `assets/js/main.js` → objeto `EN` |
| Estilos | `assets/css/styles.css` |

## Pendiente antes de publicar
- Confirmar con la barbería los precios marcados como "Consultar" y el contenido del combo de S/ 80.
- Al tener dominio: añadir `<link rel="canonical">` y usar URL absoluta en `og:image`.
