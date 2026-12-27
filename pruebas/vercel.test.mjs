import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const lee = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('Vercel oculta la web a los buscadores solo mientras es una prueba', () => {
  const publicada = /export const publicada = true/.test(lee('src/data/sitio.js'));
  const oculta = (JSON.parse(lee('vercel.json')).headers ?? []).some(h => h.headers.some(x => x.key === 'X-Robots-Tag'));
  assert.equal(oculta, !publicada, 'Al cambiar «publicada» hay que quitar o poner X-Robots-Tag en vercel.json');
});
