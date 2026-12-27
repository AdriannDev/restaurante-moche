# Web de Restaurante Moche

Sitio estático en Astro con GSAP y Lenis. Necesita Node 22 o superior.

```
npm install
npm run dev      # verla mientras se cambia
npm run build    # sitio listo para subir, en dist/
npm run vista    # lo mismo y además moche-v3.html, un solo archivo que se abre con doble clic
```

| Para cambiar | Archivo |
|---|---|
| Platos, precios y orden del muro | `src/data/carta.js` |
| Direcciones, horarios, teléfonos y redes | `src/data/locales.js` |
| Textos del inicio | `src/pages/index.astro` |
| Segundos que dura cada foto de la portada | `DUR` en `src/scripts/inicio.js` |
| Colores y estilos | `src/styles/global.css` |
| Fotos: ponerlas en `fuentes/` y correr | `python3 fotos.py fuentes` |
