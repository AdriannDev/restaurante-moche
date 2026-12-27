import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { quieto, conRaton, cambiaFoto, esLunes, hoy } from './comun.js';
import { carta, portada, plato } from '../data/carta.js';
import { abreFicha } from './ficha.js';

const DUR = 3.5, ESPERA = 7; // segundos por plato, y cuánto se queda el que la persona elige

function hero(e) {
  const P = portada.map(plato), tiras = e.$$('.tira'), nombre = e.$('.nombre'), desc = e.$('.desc');
  let act = -1, reloj;
  const corre = seg => {
    reloj?.kill();
    gsap.set(tiras.map(t => t.lastElementChild), { scaleX: 0 });
    if (quieto) return;
    reloj = gsap.to(tiras[act].lastElementChild, { scaleX: 1, duration: seg, ease: 'none', onComplete: () => abre(act + 1) });
  };
  function abre(k, seg = DUR, primera) {
    k = (k + P.length) % P.length;
    if (k === act) return corre(seg);
    act = k;
    tiras.forEach((t, j) => { t.classList.toggle('on', j === k); t.ariaPressed = j === k; });
    nombre.innerHTML = P[k].n.split(' ').map(w => `<span><b>${w}</b></span>`).join(' ');
    desc.textContent = P[k].d;
    if (!quieto) {
      gsap.fromTo(nombre.querySelectorAll('b'), { yPercent: 110 }, { yPercent: 0, duration: .85, stagger: .06, ease: 'expo.out', delay: primera ? .5 : .1 });
      gsap.fromTo(desc, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, delay: primera ? .9 : .25 });
    }
    corre(seg);
  }
  tiras.forEach((t, k) => {
    let espera;
    e.on(t, 'click', () => abre(k, ESPERA));
    if (conRaton) {
      e.on(t, 'mouseenter', () => { if (k !== act) espera = setTimeout(() => abre(k, ESPERA), 130); });
      e.on(t, 'mouseleave', () => clearTimeout(espera));
    }
    // con el teclado dentro de las fotos, nada se mueve solo
    e.on(t, 'focus', () => { if (t.matches(':focus-visible')) { abre(k, ESPERA); reloj?.pause(); } });
    e.on(t, 'blur', () => reloj?.play());
  });
  let x0 = null;
  const sec = e.$('.portada');
  e.on(sec, 'touchstart', v => { x0 = v.touches[0].clientX; }, { passive: true });
  e.on(sec, 'touchend', v => { const d = v.changedTouches[0].clientX - x0; if (Math.abs(d) > 45) abre(act + (d < 0 ? 1 : -1), ESPERA); }, { passive: true });
  e.ve(sec, si => { if (reloj) si ? reloj.play() : reloj.pause(); });
  e.alSalir(() => reloj?.kill());
  abre(esLunes() ? Math.max(0, portada.indexOf('shambar')) : 0, DUR, true);
  if (quieto) return;
  gsap.from(tiras, { yPercent: k => (k % 2 ? -101 : 101), duration: 1.2, stagger: .06, ease: 'expo.inOut' });
  gsap.to(e.$('.tiras'), { yPercent: 14, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom top', scrub: true } });
}

function historia(e) {
  if (quieto) return;
  e.$$('.frase img').forEach(i => gsap.fromTo(i, { clipPath: 'inset(0% 100% 0% 0% round 99px)' }, { clipPath: 'inset(0% 0% 0% 0% round 99px)', ease: 'power2.out', scrollTrigger: { trigger: i, start: 'top 96%', end: 'top 62%', scrub: .5 } }));
  const r = e.$('.relato');
  r.innerHTML = r.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');
  gsap.fromTo(r.children, { opacity: .46 }, { opacity: 1, stagger: .5, ease: 'none', scrollTrigger: { trigger: r, start: 'top 82%', end: 'bottom 58%', scrub: .4 } });
  gsap.fromTo(e.$('.origen figure'), { clipPath: 'inset(18% 12% 18% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: e.$('.origen figure'), start: 'top 92%', end: 'top 30%', scrub: true } });
  gsap.fromTo(e.$('.origen img'), { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: e.$('.origen figure'), start: 'top 92%', end: 'bottom 60%', scrub: true } });
}

function muro(e) {
  const caja = e.$('.muro'), todos = e.$$('.pl'), botones = e.$$('.cats button');
  let cat = 'Todo';
  /** Reparte las fotos grandes para que ninguna fila quede coja. */
  function acomoda() {
    const col = getComputedStyle(caja).gridTemplateColumns.split(' ').length;
    const v = todos.filter(p => cat === 'Todo' || p.dataset.c === cat);
    todos.forEach(p => { p.hidden = !v.includes(p); });
    const falta = cat === 'Todo' ? v.filter(p => p.dataset.g).length : (col - v.length % col) % col;
    const orden = [...v].sort((a, b) => (b.dataset.g ?? 0) - (a.dataset.g ?? 0));
    const grandes = new Set(orden.slice(0, falta));
    v.forEach(p => p.classList.toggle('g', grandes.has(p)));
    return v;
  }
  const filtra = c => {
    cat = c;
    botones.forEach(b => { b.ariaPressed = b.textContent === c; });
    acomoda(); ScrollTrigger.refresh();
  };
  e.$('.cats').addEventListener('click', v => {
    const b = v.target.closest('button');
    if (!b || b.textContent === cat) return;
    if (!document.startViewTransition || quieto) return filtra(b.textContent);
    todos.forEach((p, k) => { p.style.viewTransitionName = 'pl-' + k; });
    document.startViewTransition(() => filtra(b.textContent)).finished.finally(() => todos.forEach(p => { p.style.viewTransitionName = ''; }));
  });
  let ancho = innerWidth;
  e.on(window, 'resize', () => { if (innerWidth !== ancho) { ancho = innerWidth; acomoda(); } });
  e.on(caja, 'click', v => {
    const b = v.target.closest('.pl');
    if (!b) return;
    const vista = todos.filter(p => !p.hidden);
    abreFicha(vista.map(p => carta.find(c => c.id === p.dataset.id)), vista.indexOf(b), b.querySelector('img'));
  });
  acomoda();
}

/** Los demás platos: los nombres se encienden uno a uno y la foto los acompaña. */
function otros(e) {
  const l = e.$('.otros-lista'), a = [...l.querySelectorAll('a')], marco = e.$('.otros-foto');
  let k = 0, reloj, dentro = false, visible = false;
  marco.dataset.va = a[0].dataset.i;
  const va = n => {
    const sube = n >= k || (k === a.length - 1 && !n);
    k = n % a.length;
    a.forEach((x, j) => x.classList.toggle('on', j === k));
    cambiaFoto(marco, a[k].dataset.i, sube);
  };
  const corre = () => { clearInterval(reloj); if (visible && !dentro && !quieto) reloj = setInterval(() => va((k + 1) % a.length), 2600); };
  a.forEach((x, j) => {
    e.on(x, 'pointerenter', v => { if (v.pointerType === 'mouse') { dentro = true; corre(); va(j); } });
    e.on(x, 'focus', () => { dentro = true; corre(); va(j); });
    e.on(x, 'blur', () => { dentro = false; corre(); });
  });
  e.on(l, 'pointerleave', () => { dentro = false; corre(); });
  e.ve(marco, si => { visible = si; corre(); }, { threshold: .3 });
  e.alSalir(() => clearInterval(reloj));
}

function fuegoYDulce(e) {
  if (quieto) return;
  const S = e.$('.fuego');
  gsap.fromTo(e.$('.f'), { clipPath: 'inset(24% 22% 24% 22%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: S, start: 'top 70%', end: 'top top', scrub: true } });
  // en computadora el plato sube al costado del fuego y ya está entero cuando la sección se queda quieta;
  // en celular van uno sobre otro: primero se ve al cocinero, y luego sube el plato y empuja el fuego hacia arriba
  const chico = matchMedia('(max-width: 760px)').matches, sube = { trigger: S, start: chico ? 'top -8%' : 'top 55%', end: chico ? 'top -38%' : 'top top', scrub: true };
  gsap.fromTo(e.$('.lomo'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: sube });
  if (chico) gsap.fromTo(e.$('.f'), { yPercent: 0 }, { yPercent: -34, ease: 'none', scrollTrigger: { ...sube } });
  gsap.fromTo(e.$('.lomo img'), { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: S, start: 'top 55%', end: 'bottom bottom', scrub: true } });
  gsap.fromTo(e.$('.f img'), { scale: 1.35 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: S, start: 'top 70%', end: 'bottom bottom', scrub: true } });
  e.$$('[data-y]').forEach(f => gsap.fromTo(f, { y: +f.dataset.y }, { y: -f.dataset.y, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } }));
  // chispas
  const c = e.$('.fuego canvas'), g = c.getContext('2d'), N = [...Array(46)].map(() => ({ v: Math.random() }));
  let ver = false;
  e.ve(c, si => { ver = si; });
  e.cada((t, dt) => {
    if (!ver) return;
    const w = c.clientWidth, h = c.clientHeight;
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    g.clearRect(0, 0, w, h);
    for (const n of N) {
      n.v += dt / 1000 * (n.s ||= .16 + Math.random() * .3);
      if (n.v > 1) { n.v = 0; n.x = .52 + Math.random() * .3; n.r = 1 + Math.random() * 2; n.a = Math.random() * 7; }
      if (!n.x) continue;
      g.globalAlpha = Math.sin(n.v * 3.14) * .95;
      g.fillStyle = n.v < .4 ? '#ffd68a' : '#ff7a2e';
      g.beginPath(); g.arc((n.x + Math.sin(n.v * 7 + n.a) * .035) * w, (.74 - n.v * .7) * h, n.r, 0, 7); g.fill();
    }
  });
}

/** Los banners con fechas se muestran solo en sus días, según la hora de Lima. */
function banners(e) {
  const hoyLima = hoy().map(n => String(n).padStart(2, '0')).join('-');
  e.$$('.banner').forEach(b => { b.hidden = (b.dataset.desde ?? '') > hoyLima || (b.dataset.hasta ?? '9999') < hoyLima; });
}

export default function inicio(e) { banners(e); hero(e); historia(e); muro(e); otros(e); fuegoYDulce(e); }
