// Arma la carta en PDF con los mismos datos de la web: si cambia un precio en el panel, también cambia aquí.
// Hoja A4 con letra grande, para leerla en el celular sin acercarla. Medidas en puntos (72 por pulgada).
import path from 'node:path';
import PDFDocument from 'pdfkit';
import sharp from 'sharp';
import contenido from '../data/contenido.json';
import * as web from '../data/carta.js';
import { locales as sedes, horario, fecha, marcar, comoLlegar, redes } from '../data/locales.js';
import { iconos } from '../data/iconos.js';
import { publicada, aviso, lema } from '../data/sitio.js';

const W = 595.28, H = 841.89, M = 44, ANCHO = W - M * 2, HUECO = 4;
const BARRA = 52, PIE = 52, AIRE = 14; // franja de arriba, nota de abajo y espacio entre platos
const NOCHE = '#170e0a', TINTA = '#1c110c', SUAVE = '#5b4a42', ROJO = '#c42f18', ORO = '#e6b85c', CLARO = '#d9cbc3';

const emojis = /\s*(?:(?![©®™])[\p{Extended_Pictographic}\p{RI}\p{EMod}\u{fe0f}\u{200d}\u{20e3}])+/gu;
/** Copia los datos sin saltos de línea ni emojis: las letras del PDF no los tienen y dejarían un hueco. */
const limpia = x => JSON.parse(JSON.stringify(x), (_, v) => (typeof v === 'string' ? v.replace(emojis, '').replace(/\s+/g, ' ').trim() : v));
const { secciones, carta, nota, foco } = limpia(web), locales = limpia(sedes);

// Plato de la portada, y las dos fotos que no son de un plato: la de «Flameado al momento» y la del local.
const { fuego, locales: puertas } = contenido.inicio;
const TAPA = 'pulpo-a-la-parrilla', FUEGO = fuego.foto.i, FACHADA = puertas.foto.i;
// Platos que ponen la foto en cada sección, por su id. El primer grupo la abre; los demás van en sus páginas siguientes.
// Si uno sale de la carta o se queda sin foto, lo reemplaza otro de su sección. Una sección nueva no necesita estar aquí.
const fotos = {
  entradas: [['causa-limena'], ['causa-trujillana', 'choncholi-de-pulpo', 'hueveras-fritas']],
  ceviches: [['ceviche-de-pescado'], ['ronda-fria', 'ceviche-carretillero', 'tiradito']],
  sopas: [['shambar']],
  casa: [['arroz-con-pato'], ['cabrito-a-la-nortena', 'cuy-frito']],
  mar: [['pulpo-a-la-parrilla'], ['arroz-con-mariscos', 'jalea-mixta'], ['timbal-de-langostinos', 'tacu-tacu-en-salsa-de-mariscos', 'chaufa']],
  carnes: [['lomo-con-fettuccini-a-la-huancaina'], ['fuego', 'lomo-saltado']],
  postres: [['crema-volteada']],
  bar: [['algarrobina'], ['pisco-sour', 'tropical-moche', 'moche-mule']],
};
// Encuadre de las fotos que aquí necesitan otro distinto al de la web, por nombre de foto: si la foto cambia, se usa el de la web.
// La marca del final es la que pone traer.mjs a las fotos de Sanity.
const encuadre = {
  causa: '50% 47%', lomo: '54% 30%', algarrobina: '50% 34%', local: '50% 3%',
  'causa-fe24e7d2': '50% 47%', 'lomo-fe45d369': '54% 30%', 'algarrobina-f6956855': '50% 34%', 'local-f06c7774': '50% 3%',
};

const platosDe = s => carta.filter(p => p.s === s.id);
const opciones = p => (Array.isArray(p.p) ? p.p : []);
/** Parte una lista en n grupos parejos. Si n no es entero, lo sube. */
function parejos(l, n) {
  const corte = k => Math.ceil(k * l.length / Math.ceil(n));
  return Array.from({ length: Math.ceil(n) }, (_, k) => l.slice(corte(k), corte(k + 1)));
}
/** Pie de una foto: el plato, o los platos de esa sección, que se ven en ella. */
const nombre = (i, platos) => (i === FUEGO ? limpia(fuego.titulo) : new Intl.ListFormat('es').format(platos.filter(p => p.i === i).map(p => p.n)));
/** Fotos de cada página de una sección: las elegidas arriba y, si hay más páginas, las de sus otros platos. */
function fotosDe(s) {
  const suyos = platosDe(s).filter(p => p.i), [[primero] = [], ...filas] = fotos[s.id] ?? [];
  const foto = id => (id === 'fuego' ? FUEGO : suyos.find(p => p.id === id)?.i);
  const abre = foto(primero) ?? suyos[0]?.i, puestas = new Set([abre]);
  const nueva = i => i && !puestas.has(i) && puestas.add(i);
  const elegidas = filas.map(f => f.map(foto).filter(nueva)), otras = suyos.map(p => p.i).filter(nueva);
  elegidas.forEach((f, k) => f.push(...otras.splice(0, filas[k].length - f.length))); // completa las filas donde falta una
  return [abre && [abre], ...elegidas.filter(f => f.length), ...parejos(otras, otras.length / 3)];
}
const precio = v => (v > 0 ? `S/ ${v}` : 'Consultar');
const suma = l => l.reduce((a, b) => a + b, 0);

/* ---------- Fotos: se recortan y oscurecen aquí, para que el PDF salga liviano y sin transparencias ---------- */
const velo = (w, h, paradas, color = '#120a07') => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><linearGradient id="v" x2="0" y2="1">${paradas.map(([o, a]) => `<stop offset="${o}" stop-color="${color}" stop-opacity="${a}"/>`).join('')}</linearGradient><rect width="100%" height="100%" fill="url(#v)"/></svg>`);

/** Recorta la foto a w por h puntos sin perder su parte importante, a 160 puntos por pulgada como máximo. */
async function recorta(i, w, h, paradas, color) {
  const im = sharp(path.resolve('public/img', `${i}.webp`)), { width: a, height: b } = await im.metadata();
  const [px, py] = (encuadre[i] ?? foco[i] ?? '50% 50%').match(/[\d.]+/g).map(n => n / 100), e = Math.max(w / a, h / b);
  const cw = Math.min(a, Math.round(w / e)), ch = Math.min(b, Math.round(h / e));
  const sw = Math.min(cw, Math.round(w * 160 / 72)), sh = Math.round(sw * h / w);
  return im.extract({ left: Math.round((a - cw) * px), top: Math.round((b - ch) * py), width: cw, height: ch })
    .resize(sw, sh, { fit: 'fill' }).composite([{ input: velo(sw, sh, paradas, color) }]).jpeg({ quality: 76, mozjpeg: true }).toBuffer();
}
const medallon = px => sharp(path.resolve('public/logo-560.webp')).resize(px);

async function arma() {
  const doc = new PDFDocument({
    autoFirstPage: false, size: 'A4', margin: 0, font: path.resolve('src/pdf/letras/gloock.ttf'),
    pdfVersion: '1.7', tagged: true, lang: 'es-PE', displayTitle: true,
    info: { Title: 'La carta de Restaurante Moche', Subject: `Platos y precios en soles. ${lema}.`, Creator: 'Web de Restaurante Moche' },
  });
  for (const [n, f] of [['titular', 'gloock'], ['texto', 'figtree-400'], ['media', 'figtree-600'], ['fuerte', 'figtree-700']]) doc.registerFont(n, path.resolve('src/pdf/letras', `${f}.ttf`));
  const partes = [], fin = new Promise((ok, mal) => doc.on('data', d => partes.push(d)).on('end', () => ok(Buffer.concat(partes))).on('error', mal));
  const todo = doc.struct('Document');
  doc.addStructure(todo);

  /* ---------- Texto ---------- */
  const mide = (f, t, s) => doc.font(f).fontSize(t).widthOfString(s);
  /** Tamaño t, o el que haga falta para que el texto quepa en w. */
  const cabe = (f, t, s, w) => Math.min(t, t * w / mide(f, t, s));
  /** Escribe un renglón. y es la línea donde se apoya la letra. */
  const pon = (f, t, color, s, x, y, o) => doc.font(f).fontSize(t).fillColor(color).text(s, x, y, { lineBreak: false, baseline: 'alphabetic', ...o });
  const derecha = (f, t, color, s, x, y, o) => pon(f, t, color, s, x - mide(f, t, s), y, o);
  /** Escribe varios renglones. El espacio al final de cada uno evita que se peguen las palabras al copiar el texto. */
  const parrafo = (f, t, color, rs, x, y, alto) => rs.forEach((r, k) => pon(f, t, color, `${r} `, x, y + k * alto));
  // Los lectores de pantalla leen lo que va en marca(), con su tipo, y se saltan lo que va en adorno().
  const marca = (padre, tipo, dibuja, o) => padre.add(doc.struct(tipo, o ?? {}, dibuja));
  const adorno = dibuja => { doc.markContent('Artifact', { type: 'Layout' }); dibuja(); doc.endMarkedContent(); };
  /** Parte un texto en renglones parejos, sin dejar una palabra suelta en el último. */
  function renglones(f, t, s, w) {
    const corta = w => s.split(' ').reduce((r, p) => {
      const junto = r.length ? `${r.at(-1)} ${p}` : '';
      return junto && mide(f, t, junto) <= w ? [...r.slice(0, -1), junto] : [...r, p];
    }, []);
    const n = corta(w).length;
    if (n > 1) while (w > 8 && corta(w - 8).length === n) w -= 8;
    return corta(w);
  }
  const dorado = (y, t) => doc.linearGradient(0, y - t * .74, 0, y + t * .08).stop(.12, '#fae29c').stop(.5, '#e6b250').stop(.9, '#bb8129');
  const puntos = (x1, x2, y) => adorno(() => doc.save().lineWidth(1.1).lineCap('round').dash(.01, { space: 3.4 }).moveTo(x1, y).lineTo(x2, y).stroke('#a8968b').restore());

  /* ---------- Cada plato ---------- */
  const COL = (ANCHO - 30) / 2;
  /** Reparte las opciones de un plato en columnas de ancho w, con la primera columna igual o más larga. */
  function columnas(ops, w) {
    const l = ops.map(([o, v]) => ({ v, r: renglones('texto', 14.5, o, w - 62) })), filas = c => suma(c.map(o => o.r.length));
    if (w === ANCHO) return [l];
    let k = 1;
    while (filas(l.slice(0, k)) < filas(l.slice(k))) k++;
    return [l.slice(0, k), l.slice(k)];
  }
  const filasDe = cols => Math.max(...cols.map(c => suma(c.map(o => o.r.length))));
  function medida(p, det) {
    const n = renglones('titular', 20, p.n, ANCHO - 90), d = det ? renglones('texto', 13.5, det, 475) : [];
    if (d.length > 12) d.splice(11, Infinity, `${d[11]}…`);
    let cols = [];
    if (opciones(p).length) {
      const una = columnas(p.p, ANCHO), dos = columnas(p.p, COL);
      cols = filasDe(dos) < filasDe(una) ? dos : una;
    }
    const filas = cols.length && filasDe(cols);
    return { p, n, d, cols, filas, alto: n.length * 24 + d.length * 18 + (filas && 3 + filas * 22) };
  }
  // Lo que no tiene precio lleva a los teléfonos de los locales.
  const cobra = (t, v, x, y) => derecha('fuerte', t, v > 0 ? TINTA : ROJO, precio(v), x, y, v > 0 ? {} : { goTo: 'locales' });
  function dibujaPlato(sec, { p, n, d, cols }, y) {
    marca(sec, 'H3', () => parrafo('titular', 20, TINTA, n, M, y + 18, 24));
    y += n.length * 24;
    if (!cols.length) {
      marca(sec, 'P', () => cobra(16, p.p, M + ANCHO, y - 6));
      puntos(M + mide('titular', 20, n.at(-1)) + 9, M + ANCHO - mide('fuerte', 16, precio(p.p)) - 7, y - 7);
    }
    if (d.length) marca(sec, 'P', () => parrafo('texto', 13.5, SUAVE, d, M, y + 12, 18));
    y += d.length * 18 + 3;
    cols.forEach((c, k) => {
      const x = M + k * (COL + 30), hasta = x + (cols.length > 1 ? COL : ANCHO);
      let b = y + 16;
      for (const { r, v } of c) {
        marca(sec, 'P', () => {
          parrafo('texto', 14.5, TINTA, r, x, b, 18);
          cobra(14.5, v, hasta, b + (r.length - 1) * 18);
        });
        puntos(x + mide('texto', 14.5, r.at(-1)) + 8, hasta - mide('fuerte', 14.5, precio(v)) - 6, b + (r.length - 1) * 18 - 1);
        b += r.length * 22;
      }
    });
  }

  /* ---------- Reparto en páginas ---------- */
  /** Notas al pie de una sección, ya partidas en renglones: la suya y la de los precios. */
  const notas = s => [['media', 14, TINTA, s.nota], ['texto', 12, SUAVE, nota]].filter(n => n[3]).map(([f, t, color, n]) => [f, t, color, renglones(f, t, n, ANCHO)]);
  /** Prueba todos los cortes y se queda con el de menos páginas y fotos de alto más parecido al ideal. */
  function reparte(s) {
    const filas = fotosDe(s), libre = H - BARRA - PIE - 4 - suma(notas(s).map(n => n[3].length * 16 + 6)); // lo que se reparten la foto y la lista
    const platos = platosDe(s).flatMap((p, k) => {
      // «La de la foto lleva…» solo tiene sentido si esa foto está en la misma página.
      const d = !k && filas[0]?.includes(p.i) ? p.d : p.d?.replace(/ (El|La) de la foto[^.]*\./, '');
      const m = medida(p, d);
      // Una lista de opciones muy larga se parte, para que entre en la página.
      return m.filas > 16 ? parejos(p.p, m.filas / 16).map((ops, j) => medida({ ...p, p: ops, n: j ? `${p.n} (sigue)` : p.n }, j ? '' : d)) : m;
    });
    const vistos = {};
    /** El mejor reparto de los platos que faltan, desde el a, si ese plato abre la página k. Prueba sin foto solo si con foto no entra. */
    const desde = (a, k) => vistos[`${a}-${k}`] ??= busca(a, k, filas[k]) ?? busca(a, k);
    function busca(a, k, fila) {
      if (a === platos.length) return { castigo: 0, hojas: [] };
      const [min, ideal, max] = fila ? (k ? [150, 215, 300] : [215, 300, 400]) : k ? [0, 0, 0] : [96, 96, 96];
      let mejor;
      for (let b = a + 1, sobra = libre + AIRE; b <= platos.length; b++) {
        sobra -= platos[b - 1].alto + AIRE;
        if (sobra < min && (fila || b > a + 1)) break; // un plato solo y sin foto se acepta siempre
        const resto = desde(b, k + 1), castigo = 1e6 + (sobra - ideal) ** 2 + resto.castigo;
        if (castigo >= mejor?.castigo) continue;
        const alto = Math.max(min, Math.min(sobra, max)), aire = AIRE + Math.max(0, Math.min(9, (sobra - alto) / Math.max(1, b - a - 1)));
        mejor = { castigo, hojas: [{ lista: platos.slice(a, b), alto, aire, fila }, ...resto.hojas] };
      }
      return mejor;
    }
    return desde(0, 0).hojas;
  }
  const paginas = secciones.flatMap(s => reparte(s).map((h, k) => ({ ...h, s, k })));

  /* ---------- Imágenes ---------- */
  await Promise.all(paginas.map(async h => {
    const w = h.fila && (W - HUECO * (h.fila.length - 1)) / h.fila.length;
    h.imagenes = h.fila && h.alto ? await Promise.all(h.fila.map(i => recorta(i, w, h.alto, h.k ? [[.45, 0], [1, .82]] : [[0, .72], [.26, 0], [.42, 0], [1, .9]]))) : [];
    h.w = w;
  }));
  const chico = await medallon(150).flatten({ background: NOCHE }).jpeg({ quality: 86 }).toBuffer();

  /* ---------- Piezas comunes ---------- */
  let hoja = 1;
  const sello = doc.openImage(chico);
  function pagina(titulo) {
    doc.addPage();
    hoja++;
    adorno(() => {
      doc.rect(0, 0, W, BARRA).fill(NOCHE).image(sello, M - 2, 8, { width: 36 });
      pon('titular', 25, dorado(34, 25), 'Moche', M + 43, 34);
      derecha('fuerte', 13, '#fff', String(hoja), W - M, 31);
      if (titulo) derecha('media', 13, CLARO, titulo, W - M - 14 - mide('fuerte', 13, String(hoja)), 31);
    });
  }

  /* ---------- Portada ---------- */
  doc.addPage();
  doc.outline.addItem('Portada');
  const inicio = doc.struct('Sect');
  todo.add(inicio);
  const centro = (f, t, color, s, y) => pon(f, t, color, s, (W - mide(f, t, s)) / 2, y);
  adorno(() => doc.rect(0, 0, W, H).fill(NOCHE));
  const ALTO = 536, { i: tapa } = carta.find(p => p.id === TAPA && p.i) ?? carta.find(p => p.i);
  const plato = await recorta(tapa, W, ALTO, [[0, 1], [.17, .97], [.32, .1], [.42, 0], [.78, 0], [1, .94]], NOCHE);
  marca(inicio, 'Figure', () => doc.image(plato, 0, H - ALTO, { width: W, height: ALTO }), { alt: nombre(tapa, carta) });
  const grande = await medallon(560).flatten({ background: NOCHE }).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
  marca(inicio, 'Figure', () => doc.image(grande, (W - 214) / 2, 34, { width: 214 }), { alt: 'Medallón de Moche' });
  marca(inicio, 'P', () => centro('titular', 118, dorado(346, 118), 'Moche', 346));
  marca(inicio, 'H1', () => centro('titular', 33, '#fff', 'La carta', 391));
  marca(inicio, 'P', () => centro('media', cabe('media', 16, lema, ANCHO), '#fff', lema, H - 34));

  /* ---------- Secciones ---------- */
  let sec;
  for (const { s, k, lista, alto, aire, fila, imagenes, w } of paginas) {
    pagina(k ? s.n : '');
    if (!k) { doc.outline.addItem(s.n); sec = doc.struct('Sect', { title: s.n }); todo.add(sec); }
    if (!fila && !k) adorno(() => doc.rect(0, BARRA, W, alto).fill(NOCHE));
    imagenes.forEach((im, j) => {
      const x = j * (w + HUECO), n = nombre(fila[j], platosDe(s));
      marca(sec, 'Figure', () => doc.image(im, x, BARRA, { width: w, height: alto }), { alt: n });
      const rs = renglones('titular', 18, n, w - 28);
      marca(sec, 'Caption', () => (k ? parrafo('titular', 18, '#fff', rs, x + 16, BARRA + alto - 16 - (rs.length - 1) * 20, 20) : derecha('media', cabe('media', 13.5, n, ANCHO), '#fff', n, W - M, BARRA + 26)));
    });
    if (!k) marca(sec, 'H2', () => pon('titular', cabe('titular', 80, s.n, ANCHO), '#fff', s.n, M - 2, BARRA + alto - 24));
    let y = BARRA + alto + 24;
    for (const m of lista) { dibujaPlato(sec, m, y); y += m.alto + aire; }
    let pie = H - 8 - suma(notas(s).map(n => n[3].length * 16 + 4)) + 4;
    for (const [f, t, color, rs] of notas(s)) { marca(sec, 'P', () => parrafo(f, t, color, rs, M, pie, 16)); pie += rs.length * 16 + 4; }
  }

  /* ---------- Locales ---------- */
  const icono = (n, x, y, t, color) => adorno(() => doc.save().translate(x, y).scale(t / 24).path(iconos[n]).fill(color).restore());
  const enlace = (f, t, color, s, x, y, link, o) => marca(sec, 'Link', () => pon(f, t, color, s, x, y, { link, ...o }));
  const X2 = M + 176, ancho2 = W - M - X2; // columna de la dirección, el horario y los teléfonos
  const casas = locales.map(l => {
    const n = renglones('titular', 27, l.n, 164), d = l.d ? renglones('texto', 13, l.d, 164) : [];
    const dir = renglones('texto', 14.5, l.dir, ancho2), abre = renglones('texto', 14.5, l.abre ? `Abre el ${fecha(l.abre)}. ${horario(l)}` : horario(l), ancho2);
    return { l, n, d, dir, abre, alto: Math.max(40 + (dir.length + abre.length) * 18, 14 + n.length * 28 + d.length * 17) };
  });
  sec = doc.struct('Sect', { title: 'Locales y reservas' });
  todo.add(sec);
  // La lista termina siempre a la misma altura y la foto ocupa lo que queda arriba. Desde el séptimo local hace falta otra hoja.
  for (const [k, tanda] of parejos(casas, suma(casas.map(c => c.alto)) / 516).entries()) {
    pagina(k ? 'Locales y reservas' : '');
    adorno(() => doc.rect(0, BARRA, W, H - BARRA).fill(NOCHE));
    let y = k ? BARRA + 20 : 744 - suma(tanda.map(c => c.alto));
    if (!k) {
      doc.addNamedDestination('locales');
      doc.outline.addItem('Locales y reservas');
      const alto = y - 44 - BARRA, frente = await recorta(FACHADA, W, alto, [[0, 0], [.5, 0], [1, 1]], NOCHE);
      marca(sec, 'Figure', () => doc.image(frente, 0, BARRA, { width: W, height: alto }), { alt: 'Fachada de un local de Moche' });
      marca(sec, 'H2', () => pon('titular', 56, '#fff', 'Locales y reservas', M - 2, y - 46));
      marca(sec, 'P', () => pon('texto', 15, CLARO, 'Escríbenos por WhatsApp para reservar tu mesa o pedir a domicilio.', M, y - 20));
    }
    for (const { l, n, d, dir, abre, alto } of tanda) {
      const y0 = y, fin = y + alto - 12, cel = l.tel ?? (l.wa && 'WhatsApp');
      adorno(() => doc.moveTo(M, y0).lineTo(W - M, y0).lineWidth(.8).stroke('#46352b'));
      marca(sec, 'H3', () => parrafo('titular', 27, '#fff', n, M, y0 + 30, 28));
      if (l.d) marca(sec, 'P', () => parrafo('texto', 13, CLARO, d, M, y0 + 19 + n.length * 28, 17));
      marca(sec, 'P', () => parrafo('texto', 14.5, '#fff', dir, X2, y0 + 25, 18));
      marca(sec, 'P', () => parrafo('texto', 14.5, CLARO, abre, X2, y0 + 26 + dir.length * 18, 18));
      if (l.wa) icono('whatsapp', X2, fin - 12, 14, '#3ecf74');
      if (cel) enlace('fuerte', 15, ORO, cel, X2 + (l.wa ? 20 : 0), fin, l.wa ? `https://wa.me/${l.wa}` : marcar(l.tel));
      if (l.fijo) enlace('fuerte', 15, ORO, l.fijo, X2 + (cel ? 130 : 0), fin, marcar(l.fijo));
      enlace('media', 14.5, '#fff', 'Cómo llegar', W - M - mide('media', 14.5, 'Cómo llegar'), fin, comoLlegar(l), { underline: true });
      y += alto;
    }
  }
  const usuario = url => new URL(url).pathname.split('/')[1];
  [['instagram', '@', M], ['facebook', '', X2]].filter(([n]) => redes[n]).forEach(([n, a, x]) => {
    icono(n, x, 762, 17, ORO);
    enlace('media', 14.5, '#fff', a + usuario(redes[n]), x + 25, 775, redes[n]);
  });
  if (!publicada) marca(sec, 'P', () => parrafo('texto', 12, CLARO, aviso.split(/(?<=\.) /), M, H - 36, 16));
  doc.end();
  return fin;
}

let hecho;
/** El PDF listo para guardar. Se arma una sola vez por compilación. */
export const cartaPDF = () => (hecho ??= arma());
