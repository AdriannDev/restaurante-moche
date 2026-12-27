// Arma la carta en PDF con los mismos datos de la web: si cambia un precio en data/carta.js, también cambia aquí.
// Hoja A4 con letra grande, para leerla en el celular sin acercarla. Medidas en puntos (72 por pulgada).
import path from 'node:path';
import PDFDocument from 'pdfkit';
import sharp from 'sharp';
import { secciones, carta, nota, foco } from '../data/carta.js';
import { locales, horario, marcar, comoLlegar, redes } from '../data/locales.js';
import { iconos } from '../data/iconos.js';
import { publicada, aviso } from '../data/sitio.js';

const W = 595.28, H = 841.89, M = 44, ANCHO = W - M * 2, HUECO = 4;
const BARRA = 52, PIE = 52, AIRE = 14; // franja de arriba, nota de abajo y espacio entre platos
const NOCHE = '#170e0a', TINTA = '#1c110c', SUAVE = '#5b4a42', ROJO = '#c42f18', ORO = '#e6b85c', CLARO = '#d9cbc3';

// El primer grupo abre la sección con una foto grande. Los demás van en sus páginas siguientes.
const fotos = {
  entradas: [['causa'], ['corvina', 'chonchocli', 'huevera']],
  ceviches: [['cevichehd'], ['ronda', 'ceviche', 'tiradito']],
  sopas: [['shambar']],
  casa: [['pato'], ['cabrito', 'cuyfrito']],
  mar: [['pulpo'], ['arrozmar', 'jalea'], ['timbal', 'tacutacu', 'chaufa']],
  carnes: [['lomohuanca'], ['fuego', 'lomo']],
  postres: [['crema']],
  bar: [['algarrobina'], ['pisco', 'tropical', 'cocteles']],
};
// Encuadre y pie de las fotos que aquí necesitan otro distinto al de la web.
const encuadre = { causa: '50% 47%', lomo: '54% 30%', algarrobina: '50% 34%' };
const pieDe = { fuego: 'Flameado al momento', cocteles: 'Beso Norteño y Moche Mule' };
const nombre = i => pieDe[i] ?? carta.find(p => p.i === i).n;
/** «La de la foto lleva…» solo tiene sentido si esa foto está en la misma página. */
const detalle = (p, s) => (fotos[s.id][0].includes(p.i) ? p.d : p.d?.replace(/ (El|La) de la foto[^.]*\./, ''));
const soles = v => `S/ ${v}`;
const suma = l => l.reduce((a, b) => a + b, 0);

/* ---------- Fotos: se recortan y oscurecen aquí, para que el PDF salga liviano y sin transparencias ---------- */
const velo = (w, h, paradas, color = '#120a07') => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><linearGradient id="v" x2="0" y2="1">${paradas.map(([o, a]) => `<stop offset="${o}" stop-color="${color}" stop-opacity="${a}"/>`).join('')}</linearGradient><rect width="100%" height="100%" fill="url(#v)"/></svg>`);

/** Recorta la foto a w por h puntos sin perder su parte importante, a 160 puntos por pulgada como máximo. */
async function recorta(i, w, h, paradas, { pos = encuadre[i] ?? foco[i] ?? '50% 50%', color } = {}) {
  const im = sharp(path.resolve('public/img', `${i}.webp`)), { width: a, height: b } = await im.metadata();
  const [px, py] = pos.match(/[\d.]+/g).map(n => n / 100), e = Math.max(w / a, h / b);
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
    info: { Title: 'La carta de Restaurante Moche', Subject: 'Platos y precios en soles. Cocina trujillana en Lima desde 2004.', Creator: 'Web de Restaurante Moche' },
  });
  for (const [n, f] of [['titular', 'gloock'], ['texto', 'figtree-400'], ['media', 'figtree-600'], ['fuerte', 'figtree-700']]) doc.registerFont(n, path.resolve('src/pdf/letras', `${f}.ttf`));
  const partes = [], fin = new Promise((ok, mal) => doc.on('data', d => partes.push(d)).on('end', () => ok(Buffer.concat(partes))).on('error', mal));
  const todo = doc.struct('Document');
  doc.addStructure(todo);

  /* ---------- Texto ---------- */
  const mide = (f, t, s) => doc.font(f).fontSize(t).widthOfString(s);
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
    if (n > 1) while (corta(w - 8).length === n) w -= 8;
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
    let cols = [];
    if (Array.isArray(p.p)) {
      const una = columnas(p.p, ANCHO), dos = columnas(p.p, COL);
      cols = filasDe(dos) < filasDe(una) ? dos : una;
    }
    return { p, n, d, cols, alto: n.length * 24 + d.length * 18 + (cols.length && 3 + filasDe(cols) * 22) };
  }
  function dibujaPlato(sec, { p, n, d, cols }, y) {
    marca(sec, 'H3', () => parrafo('titular', 20, TINTA, n, M, y + 18, 24));
    y += n.length * 24;
    if (!cols.length) {
      const s = p.p ? soles(p.p) : 'Consultar', x = M + ANCHO - mide('fuerte', 16, s);
      marca(sec, 'P', () => pon('fuerte', 16, p.p ? TINTA : ROJO, s, x, y - 6, p.p ? {} : { goTo: 'locales' }));
      puntos(M + mide('titular', 20, n.at(-1)) + 9, x - 7, y - 7);
    }
    if (d.length) marca(sec, 'P', () => parrafo('texto', 13.5, SUAVE, d, M, y + 12, 18));
    y += d.length * 18 + 3;
    cols.forEach((c, k) => {
      const x = M + k * (COL + 30), hasta = x + (cols.length > 1 ? COL : ANCHO);
      let b = y + 16;
      for (const { r, v } of c) {
        marca(sec, 'P', () => {
          parrafo('texto', 14.5, TINTA, r, x, b, 18);
          derecha('fuerte', 14.5, TINTA, soles(v), hasta, b + (r.length - 1) * 18);
        });
        puntos(x + mide('texto', 14.5, r.at(-1)) + 8, hasta - mide('fuerte', 14.5, soles(v)) - 6, b + (r.length - 1) * 18 - 1);
        b += r.length * 22;
      }
    });
  }

  /* ---------- Reparto en páginas ---------- */
  /** Prueba todos los cortes y se queda con el de menos páginas y fotos de alto más parecido al ideal. */
  function reparte(s) {
    const grupos = fotos[s.id], libre = H - BARRA - PIE - 26 - (s.nota ? 22 : 0); // lo que se reparten la foto y la lista
    let mejor = { castigo: Infinity };
    const prueba = (resto, hojas, castigo) => {
      if (castigo >= mejor.castigo) return;
      if (!resto.length) { mejor = { castigo, hojas }; return; }
      const k = hojas.length, fila = grupos[k], [min, ideal, max] = !k ? [215, 300, 400] : fila ? [150, 215, 300] : [0, 0, 0];
      for (let n = resto.length; n; n--) {
        const lista = resto.slice(0, n), sobra = libre - suma(lista.map(m => m.alto)) - AIRE * (n - 1);
        if (sobra < min) continue;
        const alto = Math.min(sobra, max), aire = AIRE + Math.min(9, (sobra - alto) / Math.max(1, n - 1));
        prueba(resto.slice(n), [...hojas, { lista, alto, aire, fila }], castigo + 1e6 + (sobra - ideal) ** 2);
      }
    };
    prueba(s.platos.map(p => medida(p, detalle(p, s))), [], 0);
    return mejor.hojas;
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
  const ALTO = 536, plato = await recorta('pulpo', W, ALTO, [[0, 1], [.17, .97], [.32, .1], [.42, 0], [.78, 0], [1, .94]], { pos: '50% 54%', color: NOCHE });
  marca(inicio, 'Figure', () => doc.image(plato, 0, H - ALTO, { width: W, height: ALTO }), { alt: 'Pulpo a la parrilla' });
  const grande = await medallon(560).flatten({ background: NOCHE }).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
  marca(inicio, 'Figure', () => doc.image(grande, (W - 214) / 2, 34, { width: 214 }), { alt: 'Medallón de Moche' });
  marca(inicio, 'P', () => centro('titular', 118, dorado(346, 118), 'Moche', 346));
  marca(inicio, 'H1', () => centro('titular', 33, '#fff', 'La carta', 391));
  marca(inicio, 'P', () => centro('media', 16, '#fff', 'Cocina trujillana en Lima desde 2004', H - 34));

  /* ---------- Secciones ---------- */
  let sec;
  for (const { s, k, lista, alto, aire, fila, imagenes, w } of paginas) {
    pagina(k ? s.n : '');
    if (!k) { doc.outline.addItem(s.n); sec = doc.struct('Sect', { title: s.n }); todo.add(sec); }
    imagenes.forEach((im, j) => {
      const x = j * (w + HUECO), n = nombre(fila[j]);
      marca(sec, 'Figure', () => doc.image(im, x, BARRA, { width: w, height: alto }), { alt: n });
      const rs = renglones('titular', 18, n, w - 28);
      marca(sec, 'Caption', () => (k ? parrafo('titular', 18, '#fff', rs, x + 16, BARRA + alto - 16 - (rs.length - 1) * 20, 20) : derecha('media', 13.5, '#fff', n, W - M, BARRA + 26)));
    });
    if (!k) marca(sec, 'H2', () => pon('titular', Math.min(80, 50 / mide('titular', 50, s.n) * ANCHO), '#fff', s.n, M - 2, BARRA + alto - 24));
    let y = BARRA + alto + 24;
    for (const m of lista) { dibujaPlato(sec, m, y); y += m.alto + aire; }
    if (s.nota) marca(sec, 'P', () => pon('media', 14, TINTA, s.nota, M, H - 44));
    marca(sec, 'P', () => pon('texto', 12, SUAVE, nota, M, H - 24));
  }

  /* ---------- Locales ---------- */
  pagina();
  doc.addNamedDestination('locales');
  doc.outline.addItem('Locales y reservas');
  sec = doc.struct('Sect', { title: 'Locales y reservas' });
  todo.add(sec);
  adorno(() => doc.rect(0, BARRA, W, H - BARRA).fill(NOCHE));
  const frente = await recorta('local', W, 268, [[0, 0], [.5, 0], [1, 1]], { pos: '50% 3%', color: NOCHE });
  marca(sec, 'Figure', () => doc.image(frente, 0, BARRA, { width: W, height: 268 }), { alt: 'Fachada del local de Miraflores' });
  marca(sec, 'H2', () => pon('titular', 56, '#fff', 'Locales y reservas', M - 2, 318));
  marca(sec, 'P', () => pon('texto', 15, CLARO, 'Escríbenos por WhatsApp para reservar tu mesa o pedir a domicilio.', M, 344));
  const icono = (n, x, y, t, color) => adorno(() => doc.save().translate(x, y).scale(t / 24).path(iconos[n]).fill(color).restore());
  const enlace = (f, t, color, s, x, y, link, o) => marca(sec, 'Link', () => pon(f, t, color, s, x, y, { link, ...o }));
  locales.forEach((l, k) => {
    const y = 364 + k * 76, x = M + 176;
    adorno(() => doc.moveTo(M, y).lineTo(W - M, y).lineWidth(.8).stroke('#46352b'));
    marca(sec, 'H3', () => pon('titular', 27, '#fff', l.n, M, y + 30));
    if (l.d) marca(sec, 'P', () => pon('texto', 13, CLARO, l.d, M, y + 47));
    marca(sec, 'P', () => pon('texto', 14.5, '#fff', l.dir, x, y + 25));
    marca(sec, 'P', () => pon('texto', 14.5, CLARO, horario(l), x, y + 44));
    icono('whatsapp', x, y + 52, 14, '#3ecf74');
    enlace('fuerte', 15, ORO, l.tel, x + 20, y + 64, `https://wa.me/${l.wa}`);
    if (l.fijo) enlace('fuerte', 15, ORO, l.fijo, x + 130, y + 64, marcar(l.fijo));
    enlace('media', 14.5, '#fff', 'Cómo llegar', W - M - mide('media', 14.5, 'Cómo llegar'), y + 64, comoLlegar(l), { underline: true });
  });
  [['instagram', '@restaurantemoche', redes.instagram, M], ['facebook', 'restaurantesmoche', redes.facebook, M + 176]].forEach(([n, s, url, x]) => {
    icono(n, x, 762, 17, ORO);
    enlace('media', 14.5, '#fff', s, x + 25, 775, url);
  });
  if (!publicada) marca(sec, 'P', () => parrafo('texto', 12, CLARO, aviso.split(/(?<=\.) /), M, H - 36, 16));
  doc.end();
  return fin;
}

let hecho;
/** El PDF listo para guardar. Se arma una sola vez por compilación. */
export const cartaPDF = () => (hecho ??= arma());
