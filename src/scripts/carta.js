import gsap from 'gsap';
import { quieto, conRaton, cambiaFoto } from './comun.js';
import { carta as platos } from '../data/carta.js';
import { abreFicha } from './ficha.js';

export default function carta(e) {
  const filas = e.$$('.it'), marco = e.$('.mesa-foto'), leyenda = e.$('.leyenda');
  const datos = new Map(filas.map(f => [f, platos.find(p => p.id === f.id)]));
  const ancha = matchMedia('(min-width:901px)');

  // ---------- Foto fija: cambia con el plato que se está leyendo
  let act = null, visto;
  marco.dataset.va = marco.querySelector('.capa').dataset.i;
  function muestra(f) {
    if (!f || f === act) return;
    const antes = act, p = datos.get(f), sube = !antes || filas.indexOf(f) > filas.indexOf(antes);
    act = f;
    antes?.classList.remove('on'); f.classList.add('on');
    if (!p.i) return; // se queda la última foto, con el nombre de su plato
    visto = p.n;
    cambiaFoto(marco, p.i, sube, () => {
      leyenda.innerHTML = `<span>${visto}</span>`;
      if (!quieto) gsap.from(leyenda.firstChild, { yPercent: sube ? 60 : -60, opacity: 0, duration: .5, ease: 'expo.out' });
    });
  }
  let my = null;
  const lista = e.$('.mesa-lista');
  if (conRaton) {
    e.on(lista, 'pointermove', v => { my = v.clientY; muestra(v.target.closest('.it')); });
    e.on(lista, 'pointerleave', () => { my = null; });
  }
  e.on(lista, 'focusin', v => muestra(v.target.closest('.it')));

  // ---------- Pestañas que siguen la lectura
  const pest = e.$('.secciones'), en = e.$$('.secciones a'), secc = e.$$('.cat');
  let sec = null;
  function sigue() {
    if (ancha.matches) {
      const y = my ?? innerHeight * .44;
      muestra(filas.find(f => { const r = f.getBoundingClientRect(); return r.top <= y && r.bottom > y; }));
    }
    const s = secc.findLast(x => x.getBoundingClientRect().top < innerHeight * .4) ?? secc[0];
    if (s === sec) return;
    sec = s;
    en.forEach(a => { const si = a.hash.endsWith('#' + s.id); si ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); if (si) pest.scrollTo({ left: a.offsetLeft - pest.clientWidth / 2 + a.offsetWidth / 2, behavior: quieto ? 'auto' : 'smooth' }); });
  }
  let pend = 0;
  e.on(window, 'scroll', () => { pend ||= requestAnimationFrame(() => { pend = 0; if (lista.isConnected) sigue(); }); }, { passive: true });
  sigue();

  // ---------- Ventana del plato
  const conFoto = filas.filter(f => datos.get(f).i);
  e.on(lista, 'click', v => {
    const f = v.target.closest('.it h3 button')?.closest('.it');
    if (f) abreFicha(conFoto.map(x => datos.get(x)), conFoto.indexOf(f), ancha.matches ? [...marco.querySelectorAll('.capa')].pop() : f.querySelector('.mini'));
  });

  if (!quieto) {
    gsap.from(e.$('.mesa h1'), { yPercent: 40, opacity: 0, duration: .9, ease: 'expo.out', delay: .15 });
    if (!ancha.matches) gsap.to(e.$('.mesa-foto .capa'), { yPercent: 12, ease: 'none', scrollTrigger: { trigger: marco, start: 'top 64px', end: 'bottom top', scrub: true } });
  }
}
