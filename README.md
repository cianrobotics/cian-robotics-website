# CIAN Robotics - Sitio web

Sitio estático (HTML, CSS y JavaScript, sin compilación). Para verlo, abre `index.html` en el navegador.

## Páginas

| Pestaña | Archivo |
| --- | --- |
| Principal | `index.html` |
| Cursos y kits (tienda) | `cursos.html` |
| Nosotros | `nosotros.html` |
| Regalos sorpresa (solo en diciembre) | `regalos.html` |

## Cómo editar

- **Productos y precios:** `js/productos.js`, en la lista `PRODUCTOS`. Cada producto tiene nombre, precio, imagen, lo que incluye y sus características en español (`es`) e inglés (`en`). Las compras se hacen por WhatsApp (`WHATSAPP_NUMERO`).
- **Textos del sitio (español / inglés):** `js/i18n.js`. En el HTML cada texto traducible lleva `data-i18n="clave"`.
- **Fotos de Makers y del equipo:** copia la imagen a `img/nosotros/` y reemplaza un bloque "Foto próximamente" en `nosotros.html` (hay instrucciones en un comentario ahí).
- **Colores:** variables al inicio de `css/style.css`.

## Navidad 2026: regalos sorpresa

- **Adornos:** `js/navidad.js` y `css/navidad.css` ponen copos de nieve, renos pequeños y la pestaña con forma de regalo. Se apagan solos al terminar el 25 de diciembre (fecha en `CIAN_NAVIDAD.fin`). Para quitarlos del todo, borra esos dos archivos, sus etiquetas `<link>`/`<script>` y el enlace `nav-regalos` de cada página.
- **Calendario:** `regalos.html` dibuja 24 cajas con `js/regalos.js`. Cada caja se abre cuando su regalo aparece en `regalos/publicados.js`.
- **Publicación diaria:** los 24 paquetes no están en este repositorio, sino en la computadora de CIAN Robotics. Ahí, una tarea programada de Windows (`publicar_regalos.ps1`) sube cada día después de medianoche (hora de la CDMX) la carpeta `regalos/diaNN/` y reescribe `regalos/publicados.js`. No edites esos archivos a mano.
