// Trae el contenido publicado en Sanity y lo deja en src/data/contenido.json, src/data/fotos.json y public/img.
// Corre solo antes de cada «npm run build». Mientras panel/proyecto.json no tenga projectId, la web usa lo ya guardado.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const ANCHOS = [300, 560, 760], MAX = 1080; // los mismos que en src/components/Foto.astro
const IMG = new URL('public/img/', import.meta.url), DATOS = new URL('src/data/', import.meta.url);

export const consulta = `{
  "inicio": *[_id == "inicio"][0]{ ..., "portada": portada[]._ref, "muro": muro[]._ref, "otros": otros[]._ref },
  "general": *[_id == "general"][0],
  "secciones": *[_type == "seccion"] | order(orden asc, nombre asc){ ..., "platos": platos[]-> },
  "locales": *[_type == "local"] | order(orden asc, nombre asc),
  "banners": *[_type == "banner"] | order(orden asc, _createdAt desc),
  "assets": *[_type == "sanity.imageAsset"]{ _id, url, originalFilename, "w": metadata.dimensions.width, "h": metadata.dimensions.height }
}`;

const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cifras = t => t.replace(/\D/g, '');
/** Quita vacíos, y los signos < y >, que la web tomaría por código. */
const limpia = v => (Array.isArray(v) ? v.map(limpia)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined && x !== null && x !== '').map(([k, x]) => [k, limpia(x)]))
    : typeof v === 'string' ? v.replace(/[<>]/g, '') : v);

/** Pasa lo que responde Sanity a la forma que usa la web. fotos: qué descargar. */
export function arma(d, hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' })) {
  if (!d.inicio || !d.general || !d.secciones?.length || !d.locales?.length) throw new Error('Falta publicar «Página de inicio», «Datos generales», una sección o un local.');
  const assets = new Map(d.assets.map(a => [a._id, a])), fotos = {}, foco = {};

  /** Nombre y encuadre de una foto. El nombre cambia si cambia la foto o su recorte, así ningún navegador guarda la vieja. */
  function foto(f) {
    const a = assets.get(f?.asset?._ref);
    if (!a) return undefined;
    const { left = 0, right = 0, top = 0, bottom = 0 } = f.crop ?? {};
    const w = Math.round(a.w * (1 - left - right)), h = Math.round(a.h * (1 - top - bottom));
    const i = `${slug((a.originalFilename ?? 'foto').replace(/\.\w+$/, '')).slice(0, 40) || 'foto'}-f${createHash('sha1').update(a._id + [left, right, top, bottom]).digest('hex').slice(0, 7)}`;
    fotos[i] = { url: a.url, rect: [Math.round(a.w * left), Math.round(a.h * top), w, h] };
    const pc = (v, m, t) => Math.round(Math.min(1, Math.max(0, (v - m) / t)) * 100) + '%';
    return { i, pos: f.hotspot && `${pc(f.hotspot.x, left, 1 - left - right)} ${pc(f.hotspot.y, top, 1 - top - bottom)}` };
  }
  const conAlt = f => { const x = foto(f); return x && { ...x, alt: f.alt ?? '' }; };
  const exige = (x, que) => { if (!x || (Array.isArray(x) && !x.length)) throw new Error(`Falta ${que} en el panel.`); return x; };

  const usados = new Set(), deId = new Map();
  const secciones = d.secciones.map(s => ({
    id: s.clave?.current ?? slug(s.nombre), n: s.nombre, corto: s.corto, grupo: s.grupo, nota: s.nota,
    platos: (s.platos ?? []).filter(p => p?.nombre && p.disponible !== false).map(p => {
      let id = slug(p.nombre);
      for (let k = 2; usados.has(id); k++) id = `${slug(p.nombre)}-${k}`;
      usados.add(id);
      const f = foto(p.foto);
      if (f?.pos) foco[f.i] = f.pos;
      if (f && !deId.has(p._id)) deId.set(p._id, id); // solo los que tienen foto pueden ir al inicio
      return { id, n: p.nombre, p: p.opciones?.length ? p.opciones.map(o => [o.nombre, o.precio]) : p.precio, i: f?.i, g: p.grande ? 1 : undefined, d: p.descripcion };
    }),
  })).filter(s => s.platos.length);
  const elegidos = ids => (ids ?? []).map(x => deId.get(x)).filter(Boolean);

  const I = d.inicio, G = d.general;
  const frase = (I.frase ?? []).flatMap((b, k) => [...(k ? [' '] : []), ...b.children.map(t => (t._type === 'span' ? t.text : foto(t)))]).filter(Boolean);
  const contenido = {
    inicio: {
      portada: exige(elegidos(I.portada), 'elegir platos con foto para la portada'), titulo: I.titulo,
      historia: { frase, foto: exige(conAlt(I.historiaFoto), 'la foto de la historia'), relato: I.relato, cita: I.cita, autor: I.citaAutor },
      muro: exige(elegidos(I.muro), 'elegir las fotos de la carta en el inicio'), otros: exige(elegidos(I.otros), 'elegir platos en «También en la carta»'),
      fuego: { titulo: I.fuegoTitulo, texto: I.fuegoTexto, foto: exige(conAlt(I.fuegoFoto), 'la foto de la cocina'), plato: exige(conAlt(I.fuegoPlato), 'la foto del plato de «Fuego»') },
      postre: { titulo: I.postreTitulo, texto: I.postreTexto, fotos: (I.postreFotos ?? []).map(f => ({ ...conAlt(f), n: f.nombre })).filter(f => f.i) },
      locales: { titulo: I.localesTitulo, texto: I.localesTexto, foto: exige(conAlt(I.localesFoto), 'la foto de locales del inicio') },
    },
    general: { lema: G.lema, redes: { instagram: G.instagram, facebook: G.facebook }, notaCarta: G.notaCarta, fotoLocales: exige(conAlt(G.fotoLocales), 'la foto de la página de locales') },
    banners: d.banners.filter(b => b.visible !== false && b.titulo).filter(b => !b.hasta || b.hasta >= hoy).map(b => {
      const enlace = b.destino === 'otra' ? b.url : b.destino;
      return { titulo: b.titulo, texto: b.texto, foto: conAlt(b.foto), ...(b.boton && enlace && { boton: b.boton, enlace }), desde: b.desde, hasta: b.hasta };
    }),
    locales: d.locales.filter(l => l.visible !== false).map(l => ({
      id: l.clave?.current ?? slug(l.nombre), n: l.nombre, d: l.distrito, sigla: l.sigla, dir: l.direccion, maps: l.maps, geo: l.ubicacion && [l.ubicacion.lat, l.ubicacion.lng],
      de: l.abre, a: l.cierra, abre: l.inauguracion > hoy ? l.inauguracion : undefined,
      tel: cifras(l.telefono).replace(/(\d{3})(?=\d)/g, '$1 '), fijo: l.fijo?.trim(), wa: l.conWhatsapp === false ? undefined : '51' + cifras(l.whatsapp || l.telefono), foto: foto(l.foto)?.i,
    })),
    secciones, foco,
  };
  const { i, pos } = contenido.inicio.fuego.foto;
  if (pos) foco[i] ??= pos; // el PDF de la carta también la usa
  return { contenido: limpia(contenido), fotos };
}

async function pide(url) {
  for (let n = 1; ; n++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw new Error(`${r.status} en ${new URL(url).host}`);
      return r;
    } catch (e) { if (n === 3) throw e; await new Promise(s => setTimeout(s, 1000 * n)); }
  }
}

/** Descarga las fotos que faltan, en los tamaños de la web, y borra las que ya nadie usa. */
async function baja(fotos) {
  fs.mkdirSync(IMG, { recursive: true });
  const medidas = {}, van = new Set(), tareas = [];
  for (const [i, { url, rect }] of Object.entries(fotos)) {
    const w = Math.min(MAX, rect[2]);
    medidas[i] = [w, Math.round(rect[3] * w / rect[2])];
    for (const a of [w, ...ANCHOS.filter(x => x <= w * .9)]) {
      const f = a === w ? `${i}.webp` : `${i}-${a}.webp`;
      van.add(f);
      if (!fs.existsSync(new URL(f, IMG))) tareas.push([f, `${url}?rect=${rect}&w=${a}&fm=webp&q=82`]);
    }
  }
  const total = tareas.length;
  await Promise.all([...Array(8)].map(async () => {
    for (let t; (t = tareas.pop());) fs.writeFileSync(new URL(t[0], IMG), Buffer.from(await (await pide(t[1])).arrayBuffer()));
  }));
  for (const f of fs.readdirSync(IMG)) if (f.endsWith('.webp') && !van.has(f)) fs.unlinkSync(new URL(f, IMG));
  return { medidas, total };
}

export async function trae({ projectId, dataset }, api = `https://${projectId}.api.sanity.io`) {
  const r = await pide(`${api}/v2026-12-01/data/query/${dataset}?perspective=published&query=${encodeURIComponent(consulta)}`);
  const { contenido, fotos } = arma((await r.json()).result);
  const { medidas, total } = await baja(fotos);
  const escribe = (f, d) => fs.writeFileSync(new URL(f, DATOS), JSON.stringify(d, null, 1) + '\n');
  escribe('fotos.json', medidas); escribe('contenido.json', contenido);
  console.log(`Contenido al día: ${contenido.secciones.reduce((n, s) => n + s.platos.length, 0)} platos, ${contenido.locales.length} locales, ${contenido.banners.length} banners y ${total} fotos nuevas.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const p = JSON.parse(fs.readFileSync(new URL('panel/proyecto.json', import.meta.url)));
  if (p.projectId) await trae(p).catch(e => { console.error('No se pudo traer el contenido de Sanity. ' + e.message); process.exit(1); });
  else console.log('Sanity aún no está conectado: se usa el contenido guardado.');
}
