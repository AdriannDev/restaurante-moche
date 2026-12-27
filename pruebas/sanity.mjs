// Un Sanity de mentira, lleno con la carga inicial: responde la misma consulta que el de verdad.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parse, evaluate } from 'groq-js';

const raiz = new URL('../', import.meta.url);
export function documentos() {
  execFileSync('node', [fileURLToPath(new URL('panel/carga-inicial.mjs', raiz))]);
  const medidas = JSON.parse(fs.readFileSync(new URL('src/data/fotos.json', raiz))), assets = new Map();
  const conecta = v => {
    if (!v || typeof v !== 'object') return v;
    if (Array.isArray(v)) return v.map(conecta);
    const { _sanityAsset: a, ...o } = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, conecta(x)]));
    if (!a) return o;
    const i = a.match(/([^/]+)\.webp$/)[1], [w, h] = medidas[i];
    assets.set(i, { _id: 'image-' + i, _type: 'sanity.imageAsset', url: `http://localhost:4477/img/${i}.webp`, originalFilename: i.replace(/-f[0-9a-f]{7}$/, '') + '.webp', metadata: { dimensions: { width: w, height: h } } });
    return { ...o, asset: { _type: 'reference', _ref: 'image-' + i } };
  };
  const docs = fs.readFileSync(new URL('panel/carga-inicial.ndjson', raiz), 'utf8').trim().split('\n').map(l => conecta(JSON.parse(l)));
  return [...docs, ...assets.values()];
}
export const responde = async (consulta, dataset) => (await evaluate(parse(consulta), { dataset })).get();
