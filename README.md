# Web de Restaurante Moche

Propuesta de web para Moche, restaurante de comida trujillana con cinco locales en Lima.

**No es la web oficial.** El nombre, el logo, las fotos y los datos son del restaurante y están aquí solo para mostrarle la propuesta. Falta su permiso para publicarla.

Tiene tres páginas: el inicio, la carta con precios, y los locales con las reservas. Reservas, pedidos y consultas llegan por WhatsApp al local que elige el cliente. La carta también se descarga en PDF.

## Abrirla

Necesita Node 22 o superior.

```
npm install
npm run dev      # verla mientras se cambia
npm run build    # sitio listo para subir, en dist/
npm run vista    # lo mismo y además moche.html, un solo archivo que se abre con doble clic
```

Está hecha con Astro, GSAP y Lenis. El contenido se maneja en Sanity.

El PDF se arma con PDFKit cada vez que corre `npm run build`, con los mismos platos, precios y locales de la web: no hay que editarlo aparte.

## Cambiar el contenido

Platos, precios, fotos, locales, banners y textos se manejan en un panel de Sanity, que está en `panel/`. La web los trae antes de construirse, los guarda en `src/data/contenido.json` y descarga las fotos a `public/img`. Por eso sigue siendo un sitio rápido, sin servidor ni base de datos, y si Sanity falla la web publicada no se cae.

| En el panel | Qué maneja |
|---|---|
| Carta por secciones | Secciones, y el orden de sus platos |
| Todos los platos | Nombre, precio u opciones, descripción, foto y si se muestra |
| Locales | Dirección, teléfonos, WhatsApp, horario, inauguración y mapa |
| Banners | Avisos del inicio, con fechas para que aparezcan y se vayan solos |
| Página de inicio | Portada, historia, fotos de la carta, fuego, postres y locales |
| Datos generales | Lema, nota de precios, redes y foto de la página de locales |

Lo que se guarda como borrador no sale en la web: hay que presionar «Publicar».

### Conectar Sanity la primera vez

1. Crear un proyecto en [sanity.io/manage](https://www.sanity.io/manage) con un dataset público llamado `production`, y poner su Project ID en `panel/proyecto.json`.
2. Entrar y cargar lo que la web muestra hoy:
   ```
   cd panel
   npm install
   npx sanity login
   npm run cargar
   ```
3. `npm run dev` abre el panel en `localhost:3333`. `npm run deploy` publica sus mejoras en [moche-panel.sanity.studio](https://moche-panel.sanity.studio/).
4. De vuelta en la carpeta principal, `npm run traer` trae lo publicado. `npm run build` y `npm run vista` ya lo hacen solos.

Mientras no haya Project ID, la web usa el contenido guardado en `src/data/contenido.json`.

## Versión de prueba en Vercel

La web se publica desde la rama `main` con la configuración de `vercel.json`. Cualquiera con el enlace puede verla, pero les pide a los buscadores que no la muestren.

Para que los cambios del panel salgan solos:

1. En Vercel, Settings → Git → Deploy Hooks, crear uno para la rama `main`. Su dirección funciona como una clave: no se guarda en este repositorio.
2. En [sanity.io/manage](https://www.sanity.io/manage), API → Webhooks, crear uno con esa dirección, dataset `production`, método POST, y que avise al crear, actualizar y borrar, sin borradores.

### Lo que se cambia en el código

| Para cambiar | Archivo |
|---|---|
| Segundos que dura cada foto de la portada | `DUR` en `src/scripts/inicio.js` |
| Colores y estilos | `src/styles/global.css` |
| Títulos y descripciones para Google | `titulo` y `descripcion` en `src/pages/` |

`npm run prueba` comprueba que lo que sale del panel llegue bien a la web.

## Antes de publicarla

1. Tener el permiso del restaurante y sus fotos originales. Las de `public/img` son capturas de su Instagram.
2. Confirmar con ellos precios, horarios, teléfonos e historia. Los precios de los platos son de San Isidro; los de postres y bebidas, de San Borja y Miraflores. San Juan de Lurigancho cobra menos. Nueve platos sin precio dicen «Consultar».
3. Conectar el dominio definitivo en Vercel. Con otro hosting, ponerlo en `site`, dentro de `astro.config.mjs`.
4. Cambiar `publicada` a `true` en `src/data/sitio.js`. Con eso se quita el aviso del pie y del PDF. Quitar también `X-Robots-Tag` de `vercel.json`: sin los dos cambios Google no la muestra.
5. Correr `npm run build` y subir la carpeta `dist/`.
6. Registrar la web en Google Search Console, enviarle `sitemap.xml` y poner el enlace en la ficha de Google Maps de cada local.

Las letras son Gloock y Figtree, ambas con licencia libre SIL OFL 1.1.
