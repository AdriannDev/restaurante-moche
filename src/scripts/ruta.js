// Cambio de página con telón. Si algo falla, los enlaces siguen funcionando como siempre.
import gsap from 'gsap';
import { $, $$, quieto } from './comun.js';

const PAG = ['/', '/carta/', '/locales/'], V = window.VISTA;
const limpio = p => (p.endsWith('/') ? p : p + '/');
let salir, bajarA, detener, seguir, aqui, ocupado = false;

/** De una dirección saca la página y el ancla. En la vista previa la página viaja en el hash: #/carta/#sopas */
function lee(href) {
  if (V) {
    const h = href.startsWith('#') ? href : new URL(href, location.href).hash;
    if (!h.startsWith('#/')) return { p: aqui ?? '/', h };
    const [, p, a] = h.match(/^#(\/[^#]*)(#.*)?$/);
    return { p: limpio(p), h: a ?? '' };
  }
  const u = new URL(href, location.href);
  return u.origin === location.origin ? { p: limpio(u.pathname), h: u.hash } : {};
}
const escribe = (p, h) => (V ? '#' + p + h : p + h);
const guarda = (modo, d) => { try { history[modo + 'State']({ y: 0 }, '', d); } catch { /* visor sin historial */ } };

async function trae(p) {
  if (V) return { main: V.paginas[p].content.firstElementChild.cloneNode(true), titulo: V.titulos[p] };
  const r = await fetch(p);
  if (!r.ok) throw new Error(r.status);
  const d = new DOMParser().parseFromString(await r.text(), 'text/html');
  return { main: document.adoptNode($('main', d)), titulo: d.title };
}
export function ponFotos(raiz) { if (V) $$('[data-src]', raiz).forEach(e => { e.src = V.fotos[e.dataset.src]; }); }

function marca() {
  $$('.barra [data-ruta]').forEach(a => { a.dataset.ruta === $('main').dataset.pagina ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
}
async function ir(p, h, { atras = false, y = 0 } = {}) {
  if (ocupado) return;
  if (p === aqui) { if (!atras) guarda('push', escribe(p, h)); bajarA(h, atras ? y : undefined); return; }
  ocupado = true;
  const t = $('.telon'), sello = $('img', t);
  try {
    const nueva = trae(p);
    nueva.catch(() => {});
    detener();
    if (!quieto) {
      gsap.set(t, { visibility: 'visible', yPercent: 100 });
      gsap.fromTo(sello, { scale: .55, rotate: -50, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: .7, delay: .12, ease: 'power3.out' });
      await gsap.to(t, { yPercent: 0, duration: .55, ease: 'power3.inOut' });
    }
    const { main, titulo } = await nueva;
    try { history.replaceState({ y: scrollY }, ''); } catch { /* visor sin historial */ }
    salir();
    ponFotos(main);
    $('main').replaceWith(main);
    document.title = titulo; aqui = p;
    if (!atras) guarda('push', escribe(p, h));
    seguir(h, atras ? y : 0);
    marca();
    main.focus({ preventScroll: true });
    await Promise.race([Promise.all($$('img', main).slice(0, 2).map(i => i.decode?.().catch(() => {}))), new Promise(r => setTimeout(r, 600))]);
    if (!quieto) {
      gsap.to(sello, { scale: 1.25, opacity: 0, duration: .4, delay: .2, ease: 'power2.in' });
      await gsap.to(t, { yPercent: -100, duration: .75, delay: .28, ease: 'power3.inOut' });
      gsap.set(t, { visibility: 'hidden' });
    }
  } catch {
    if (!V) location.href = p + h;
  }
  ocupado = false;
}
/** salir: apaga la página actual. seguir: enciende la nueva. bajarA: se desplaza a un ancla. */
export function iniciaRuta(f) {
  ({ salir, bajarA, detener, seguir } = f);
  const ini = lee(location.href);
  aqui = V ? '/' : ini.p;
  if (V && PAG.includes(ini.p) && ini.p !== '/') {
    const n = V.paginas[ini.p].content.firstElementChild.cloneNode(true);
    $('main').replaceWith(n); document.title = V.titulos[ini.p]; aqui = ini.p;
  }
  history.scrollRestoration = 'manual';
  ponFotos(document); marca(); seguir(ini.h, history.state?.y ?? null);
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download')) return;
    const { p, h } = lee(a.getAttribute('href'));
    if (!p || !PAG.includes(p) || /^(tel|mailto|https?):/.test(a.getAttribute('href'))) return;
    e.preventDefault();
    a.closest('dialog')?.close();
    ir(p, h);
  });
  addEventListener('popstate', e => { const { p, h } = lee(location.href); ir(p, h, { atras: true, y: e.state?.y ?? 0 }); });
  // al recargar se vuelve al mismo sitio; pagehide cubre a los navegadores sin scrollend
  for (const t of ['scrollend', 'pagehide']) addEventListener(t, () => { if (!ocupado) try { history.replaceState({ y: scrollY }, ''); } catch { /* visor sin historial */ } });
}
