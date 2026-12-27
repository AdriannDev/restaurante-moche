import gsap from 'gsap';
import { locales, hora, marcar, fecha } from '../data/locales.js';
import { foco } from '../data/carta.js';

export const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const conRaton = matchMedia('(hover:hover) and (pointer:fine)').matches;
export const $ = (q, e = document) => e.querySelector(q);
export const $$ = (q, e = document) => [...e.querySelectorAll(q)];

// En la vista previa de un solo archivo las fotos viven dentro del propio HTML.
export const foto = i => window.VISTA?.fotos[`/img/${i}.webp`] ?? `/img/${i}.webp`;

/** Cambia la foto de un marco: la nueva entra desde abajo o desde arriba y empuja un poco a la anterior. */
export function cambiaFoto(marco, i, sube = true, alMostrar) {
  if (marco.dataset.va === i) return alMostrar?.();
  const vieja = [...marco.querySelectorAll('.capa')].pop(), n = (marco.turno = (marco.turno ?? 0) + 1);
  marco.dataset.va = i;
  const nueva = Object.assign(new Image(), { src: foto(i), alt: '', className: 'capa' });
  nueva.style.objectPosition = foco[i] ?? '';
  nueva.decode().catch(() => {}).then(() => {
    if (marco.turno !== n || !marco.isConnected) return;
    vieja ? vieja.after(nueva) : marco.prepend(nueva);
    alMostrar?.();
    const borra = () => { for (let a = nueva.previousElementSibling; a?.matches('.capa'); a = nueva.previousElementSibling) a.remove(); };
    if (quieto) return borra();
    gsap.fromTo(nueva, { clipPath: sube ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)', scale: 1.18 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: .75, ease: 'expo.out', onComplete: borra });
    if (vieja) gsap.to(vieja, { yPercent: sube ? -9 : 9, duration: .75, ease: 'expo.out' });
  });
}

/** Junta lo que cada página enciende para poder apagarlo todo al salir de ella. */
export function entorno(raiz) {
  const ab = new AbortController(), fin = [];
  return {
    raiz,
    $: q => $(q, raiz),
    $$: q => $$(q, raiz),
    on: (t, tipo, f, o) => t.addEventListener(tipo, f, { ...o, signal: ab.signal }),
    ve(el, f, o) { const io = new IntersectionObserver(x => f(x[x.length - 1].isIntersecting), o); io.observe(el); fin.push(() => io.disconnect()); },
    cada(f) { gsap.ticker.add(f); fin.push(() => gsap.ticker.remove(f)); },
    alSalir: f => fin.push(f),
    apaga() { ab.abort(); fin.forEach(f => f()); },
  };
}

// ---------- Hora de Lima
const enLima = o => new Date().toLocaleString('en-US', { timeZone: 'America/Lima', ...o });
export const esLunes = () => enLima({ weekday: 'short' }) === 'Mon';
export const ahora = () => +enLima({ hour: 'numeric', hourCycle: 'h23' }) + new Date().getUTCMinutes() / 60;
export const hoy = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' }).split('-').map(Number);

/** Días que faltan para que abra un local nuevo; 0 si ya abrió. */
export const faltan = l => (l.abre ? Math.max(0, (Date.parse(l.abre) - Date.UTC(hoy()[0], hoy()[1] - 1, hoy()[2])) / 864e5) : 0);

export function estado(l) {
  if (faltan(l)) return [false, `Abre el ${fecha(l.abre)}`];
  if (!l.de) return [false, 'Horario por confirmar'];
  const h = ahora();
  if (h >= l.de && h < l.a) return [true, `Abierto hasta las ${hora(l.a)}`];
  return [false, h < l.de ? `Abre hoy a las ${hora(l.de)}` : `Abre mañana a las ${hora(l.de)}`];
}
export function ponEstados(raiz = document) {
  $$('[data-estado]', raiz).forEach(e => { const [si, t] = estado(locales[e.dataset.estado]); e.textContent = t; e.classList.toggle('si', si); });
}

// ---------- WhatsApp: el botón flotante y cualquier enlace que pida elegir local
const panel = $('#wa-panel'), HOLA = 'Hola, vengo de la web y quisiera hacer una consulta.';
const conPopover = 'showPopover' in panel; // iOS 16 y anteriores no lo tienen
function mensaje(txt) {
  $$('a', panel).forEach(a => { const l = locales[a.dataset.k]; a.href = l.wa ? `https://wa.me/${l.wa}?text=${encodeURIComponent(txt || HOLA)}` : marcar(l.tel); });
}
function muestra(si) {
  if (conPopover) return panel[si ? 'showPopover' : 'hidePopover']();
  // se abre cuando ya terminó el clic, para que ese mismo clic no cuente como tocar fuera
  setTimeout(() => { panel.classList.toggle('abierto', si); $('.wa').setAttribute('aria-expanded', si); });
}
export function abreWa(txt) { mensaje(txt); ponEstados(panel); muestra(true); $('a', panel).focus({ preventScroll: true }); }
export function iniciaWa() {
  let pedido = false;
  mensaje(); ponEstados(panel);
  panel.addEventListener('toggle', e => { $('.wa').setAttribute('aria-expanded', e.newState === 'open'); if (e.newState === 'closed') setTimeout(() => { if (!panel.matches(':popover-open')) mensaje(); }, 400); });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-wa]');
    if (b) abreWa(b.dataset.wa);
    else if (!conPopover && !panel.contains(e.target)) {
      const abierto = panel.matches('.abierto');
      if (abierto || e.target.closest('.wa')) { mensaje(); muestra(!abierto); }
    }
  });
  panel.addEventListener('click', e => { if (e.target.closest('a')) muestra(false); });
  if (!quieto) gsap.from('.wa', { scale: 0, rotate: -90, duration: .9, delay: 1.5, ease: 'back.out(1.6)', clearProps: 'all' });
}
