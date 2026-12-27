// El PDF repite la carta: que Google muestre la página, que sí tiene cómo reservar.
export const GET = ({ site }) => new Response(`User-agent: *\nAllow: /\nDisallow: /carta-moche.pdf\n\nSitemap: ${new URL('/sitemap.xml', site)}\n`);
