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

Está hecha con Astro, GSAP y Lenis. No usa base de datos ni servidor propio.

El PDF se arma con PDFKit cada vez que corre `npm run build`, con los mismos platos, precios y locales de la web: no hay que editarlo aparte.

## Qué cambiar y dónde

| Para cambiar | Archivo |
|---|---|
| Platos, precios y orden de las fotos del inicio | `src/data/carta.js` |
| Direcciones, horarios, teléfonos y redes | `src/data/locales.js` |
| Textos del inicio | `src/pages/index.astro` |
| Segundos que dura cada foto de la portada | `DUR` en `src/scripts/inicio.js` |
| Colores y estilos | `src/styles/global.css` |
| Portada, fotos y diseño de la carta en PDF | `src/pdf/carta.js` |
| Fotos: ponerlas en `fuentes/` y correr | `python3 fotos.py fuentes` |

## Antes de publicarla

1. Tener el permiso del restaurante y sus fotos originales. Las de `public/img` son capturas de su Instagram.
2. Confirmar con ellos precios, horarios, teléfonos e historia. Los precios de los platos son de San Isidro; los de postres y bebidas, de San Borja y Miraflores. San Juan de Lurigancho cobra menos. Nueve platos sin precio dicen «Consultar».
3. Poner el dominio definitivo en `site`, dentro de `astro.config.mjs`.
4. Cambiar `publicada` a `true` en `src/data/sitio.js`. Con eso Google puede mostrarla y se quita el aviso del pie y del PDF.
5. Correr `npm run build` y subir la carpeta `dist/`.
6. Registrar la web en Google Search Console, enviarle `sitemap.xml` y poner el enlace en la ficha de Google Maps de cada local.

Las letras son Gloock y Figtree, ambas con licencia libre SIL OFL 1.1.
