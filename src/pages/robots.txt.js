import { publicada } from '../data/sitio.js';

// Mientras es una prueba no se bloquea nada: el buscador tiene que poder entrar para leer el «noindex».
const prueba = 'User-agent: *\nAllow: /\n';
// El PDF repite la carta: que Google muestre la página, que sí tiene cómo reservar.
const final = site => `User-agent: *\nAllow: /\nDisallow: /carta-moche.pdf\n\nSitemap: ${new URL('/sitemap.xml', site)}\n`;

export const GET = ({ site }) => new Response(publicada ? final(site) : prueba);
