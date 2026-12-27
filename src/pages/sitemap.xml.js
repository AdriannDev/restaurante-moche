const paginas = ['/', '/carta/', '/locales/'];

export const GET = ({ site }) => new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paginas.map(p => `  <url><loc>${new URL(p, site)}</loc></url>`).join('\n')}
</urlset>
`);
