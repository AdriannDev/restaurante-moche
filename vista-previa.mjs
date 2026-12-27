// Junta las tres páginas ya construidas en un solo HTML que se abre con doble clic, sin servidor.
import fs from 'node:fs';

const lee = p => fs.readFileSync('dist' + p, 'utf8');
const b64 = p => fs.readFileSync('dist' + p).toString('base64');
const RUTAS = ['/', '/carta/', '/locales/'];
const html = Object.fromEntries(RUTAS.map(r => [r, lee(r + 'index.html')]));

// Rutas internas -> #/ruta/ ; imágenes -> data-src, que el programa llena con las fotos incluidas
const adapta = s => s
  .replace(/ srcset="[^"]*"/g, '').replace(/ sizes="[^"]*"/g, '')
  .replace(/ src="(\/(?!_astro)[^"]+)"/g, (_, u) => ` data-src="${u.replace('-560.webp', u.startsWith('/img/') ? '.webp' : '-560.webp')}"`)
  .replace(/href="\/(carta\/|locales\/)?(#[^"]*)?"/g, (_, p = '', h = '') => `href="#/${p}${h}"`);

const principal = Object.fromEntries(RUTAS.map(r => [r, adapta(html[r].match(/<main[\s\S]*<\/main>/)[0])]));
const titulos = Object.fromEntries(RUTAS.map(r => [r, html[r].match(/<title>([\s\S]*?)<\/title>/)[1].replace(/&#38;|&amp;/g, '&')]));
const css = fs.readdirSync('dist/_astro').filter(f => f.endsWith('.css')).map(f => lee('/_astro/' + f)).join('\n')
  .replace(/url\((\/fonts\/[^)]+)\)/g, (_, u) => `url(data:font/woff2;base64,${b64(u)})`);
const js = fs.readdirSync('dist/_astro').filter(f => f.endsWith('.js')).map(f => lee('/_astro/' + f)).join('\n').replace(/<\/script/g, '<\\/script');

const todo = Object.values(principal).join('') + adapta(html['/']);
const usadas = new Set([...todo.matchAll(/data-src="([^"]+)"/g)].map(m => m[1]));
for (const f of fs.readdirSync('dist/img')) if (!/-\d+\.webp$/.test(f)) usadas.add('/img/' + f);
const fotos = Object.fromEntries([...usadas].map(u => [u, b64(u)]));

const base = html['/'];
const cuerpo = adapta(base.slice(base.indexOf('<body>') + 6, base.indexOf('</body>'))).replace(/<script[\s\S]*?<\/script>/g, '');
const icono = `data:image/png;base64,${b64('/favicon.png')}`;

const salida = `<!doctype html>
<html lang="es-PE"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${titulos['/']}</title><meta name="robots" content="noindex"><meta name="theme-color" content="#170e0a"><link rel="icon" href="${icono}">
<style>${css}</style></head><body>${cuerpo}
${RUTAS.map(r => `<template data-pagina-de="${r}">${principal[r]}</template>`).join('\n')}
<script>(() => {
  const F = ${JSON.stringify(fotos)}, fotos = {};
  for (const u in F) { const b = atob(F[u]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); fotos[u] = URL.createObjectURL(new Blob([a], { type: 'image/webp' })); }
  const paginas = {}; document.querySelectorAll('template[data-pagina-de]').forEach(t => { paginas[t.dataset.paginaDe] = t; });
  const pdf = URL.createObjectURL(new Blob([Uint8Array.from(atob('${b64('/carta-moche.pdf')}'), c => c.charCodeAt(0))], { type: 'application/pdf' }));
  for (const d of [document, ...Object.values(paginas).map(t => t.content)]) d.querySelectorAll('a[download]').forEach(a => { a.href = pdf; });
  window.VISTA = { fotos, paginas, titulos: ${JSON.stringify(titulos)} };
})();</script>
<script type="module">${js}</script>
</body></html>`;
const destino = process.argv[2] ?? 'moche.html';
fs.writeFileSync(destino, salida);
console.log(destino, (salida.length / 1024 / 1024).toFixed(1) + ' MB', Object.keys(fotos).length, 'imágenes');
