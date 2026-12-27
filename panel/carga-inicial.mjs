// Arma carga-inicial.ndjson con lo que la web muestra hoy, para llenar Sanity la primera vez.
// Uso: npm run cargar (necesita haber entrado antes con «npx sanity login»).
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const c = JSON.parse(fs.readFileSync(new URL('../src/data/contenido.json', import.meta.url)));
const clave = (() => { let n = 0; return () => 'k' + (n++).toString(36); })();
const ref = _ref => ({ _type: 'reference', _key: clave(), _ref });
const refs = ids => ids.map(id => ref('plato-' + id));

/** Foto de public/img con su punto de interés. */
function foto(i, { pos = c.foco[i], ...mas } = {}) {
  if (!i) return undefined;
  const [x, y] = (pos ?? '50% 50%').split(' ').map(n => parseFloat(n) / 100);
  return {
    _type: 'image', _sanityAsset: 'image@' + pathToFileURL(new URL(`../public/img/${i}.webp`, import.meta.url).pathname).href,
    hotspot: { _type: 'sanity.imageHotspot', x, y, width: .3, height: .3 }, crop: { _type: 'sanity.imageCrop', top: 0, bottom: 0, left: 0, right: 0 }, ...mas,
  };
}
const conAlt = ({ i, pos, alt }) => foto(i, { pos, alt });
const slug = current => ({ _type: 'slug', current });
const { inicio: I, general: G } = c, docs = [];

c.secciones.forEach((s, k) => {
  docs.push({ _id: 'seccion-' + s.id, _type: 'seccion', nombre: s.n, corto: s.corto, nota: s.nota, grupo: s.grupo, orden: k + 1, clave: slug(s.id), platos: refs(s.platos.map(p => p.id)) });
  for (const p of s.platos) {
    const varios = Array.isArray(p.p);
    docs.push({
      _id: 'plato-' + p.id, _type: 'plato', nombre: p.n, descripcion: p.d, foto: foto(p.i), grande: Boolean(p.g), disponible: true,
      precio: varios ? undefined : p.p, opciones: varios ? p.p.map(([nombre, precio]) => ({ _type: 'opcion', _key: clave(), nombre, precio })) : undefined,
    });
  }
});
c.locales.forEach((l, k) => docs.push({
  _id: 'local-' + l.id, _type: 'local', nombre: l.n, direccion: l.dir, distrito: l.d, sigla: l.sigla, telefono: l.tel, fijo: l.fijo,
  conWhatsapp: Boolean(l.wa), whatsapp: l.wa && l.wa !== '51' + l.tel.replace(/\D/g, '') ? l.wa.slice(2) : undefined,
  abre: l.de, cierra: l.a, inauguracion: l.abre, visible: true, orden: k + 1, maps: l.maps, foto: foto(l.foto), clave: slug(l.id),
  ubicacion: l.geo && { _type: 'geopoint', lat: l.geo[0], lng: l.geo[1] },
}));
docs.push({
  _id: 'inicio', _type: 'inicio', titulo: I.titulo, portada: refs(I.portada),
  frase: [{ _type: 'block', _key: clave(), style: 'normal', markDefs: [], children: I.historia.frase.map(t => (typeof t === 'string' ? { _type: 'span', _key: clave(), marks: [], text: t } : { _key: clave(), ...foto(t.i, t.pos && { pos: t.pos }) })) }],
  historiaFoto: conAlt(I.historia.foto), relato: I.historia.relato, cita: I.historia.cita, citaAutor: I.historia.autor,
  muro: refs(I.muro), otros: refs(I.otros),
  fuegoTitulo: I.fuego.titulo, fuegoTexto: I.fuego.texto, fuegoFoto: conAlt(I.fuego.foto), fuegoPlato: conAlt(I.fuego.plato),
  postreTitulo: I.postre.titulo, postreTexto: I.postre.texto, postreFotos: I.postre.fotos.map(f => ({ _key: clave(), ...foto(f.i, { nombre: f.n, alt: f.alt }) })),
  localesTitulo: I.locales.titulo, localesTexto: I.locales.texto, localesFoto: conAlt(I.locales.foto),
}, {
  _id: 'general', _type: 'general', lema: G.lema, notaCarta: G.notaCarta, fotoLocales: conAlt(G.fotoLocales), ...G.redes,
});

fs.writeFileSync(new URL('carga-inicial.ndjson', import.meta.url), docs.map(d => JSON.stringify(d)).join('\n') + '\n');
console.log(docs.length, 'documentos listos para cargar');
