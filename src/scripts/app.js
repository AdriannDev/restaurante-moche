import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { $, $$, quieto, entorno, ponEstados, iniciaWa } from './comun.js';
import { iniciaFicha, cierraFicha } from './ficha.js';
import { iniciaRuta } from './ruta.js';
import inicio from './inicio.js';
import carta from './carta.js';
import locales from './locales.js';

gsap.registerPlugin(ScrollTrigger);
const paginas = { inicio, carta, locales };

let lenis;
if (!quieto) {
  lenis = new Lenis();
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const alto = () => $('.barra').offsetHeight;
function bajar(q, y, ya) {
  let el = null;
  try { el = q && q !== '#' ? $(q) : null; } catch { /* ancla rara */ }
  if (el?.matches('details')) el.open = true;
  const margen = el ? parseFloat(getComputedStyle(el).scrollMarginTop) || 0 : 0;
  const a = y ?? (el ? el.getBoundingClientRect().top + scrollY - alto() - margen + (el.matches('section') && !margen ? 1 : 0) : 0);
  if (lenis) lenis.scrollTo(a, ya ? { immediate: true, force: true } : { duration: 1.2 });
  else scrollTo(0, a);
}

let e, ctx;
const pie = () => {
  gsap.from('.gigante > *', { yPercent: 60, stagger: .06, ease: 'none', scrollTrigger: { trigger: '.gigante', start: 'top 104%', end: 'bottom 98%', scrub: .5 } });
  gsap.to('.sello', { rotate: 50, ease: 'none', scrollTrigger: { trigger: '.pie', start: 'top bottom', end: 'bottom bottom', scrub: .5 } });
};
function enciende(h, y) {
  const main = $('main');
  e = entorno(main);
  ponEstados();
  ctx = gsap.context(() => { paginas[main.dataset.pagina]?.(e, { lenis, bajar }); if (!quieto) pie(); });
  const barra = () => $('.barra').classList.toggle('fija', scrollY > innerHeight * .28);
  e.on(window, 'scroll', barra, { passive: true });
  if (y !== null) { lenis?.resize(); lenis?.start(); bajar(h, h ? undefined : y, true); }
  else if (h) requestAnimationFrame(() => bajar(h, undefined, true));
  barra();
  ScrollTrigger.refresh();
}
function apaga() { cierraFicha(); ctx.revert(); e.apaga(); }

iniciaRuta({ salir: apaga, seguir: enciende, detener: () => lenis?.stop(), bajarA: (h, y) => bajar(h, y) });
iniciaFicha({ abrir: () => lenis?.stop(), cerrar: () => lenis?.start() });
iniciaWa();
document.fonts.ready.then(() => ScrollTrigger.refresh());

// Menú del celular
const menu = $('#menu');
$('.abre-menu').onclick = () => { menu.showModal(); lenis?.stop(); if (!quieto) gsap.from('.menu nav a', { yPercent: 60, opacity: 0, duration: .7, stagger: .06, ease: 'expo.out', clearProps: 'all' }); };
$('.cierra-menu').onclick = () => menu.close();
menu.addEventListener('close', () => lenis?.start());
if (!quieto) { $('.marca').classList.add('brilla'); $('.marca').addEventListener('animationend', () => $('.marca').classList.remove('brilla')); }
