import gsap from 'gsap';
import { quieto, ahora, hoy, faltan } from './comun.js';
import { locales as L, hora, marcar } from '../data/locales.js';

export default function locales(e, { lenis, bajar }) {
  // ---------- Lista de locales: el mapa se carga al abrir cada uno
  const sedes = e.$$('.sede'), rl = e.$('#rl');
  function mapa(d) {
    const m = d.querySelector('.mapa');
    if (m.querySelector('iframe') || !navigator.onLine) return;
    const f = document.createElement('iframe');
    f.title = m.dataset.titulo; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
    f.onload = () => f.classList.add('listo');
    f.src = m.dataset.mapa; m.append(f);
  }
  // si el visor no deja cargar el mapa, queda el enlace que hay debajo
  e.on(document, 'securitypolicyviolation', v => { if (/frame|child/.test(v.violatedDirective)) e.$$('.mapa iframe').forEach(f => f.remove()); });
  sedes.forEach((d, k) => {
    e.on(d, 'toggle', () => { if (d.open) { mapa(d); rl.value = k; arma(); } setTimeout(() => lenis?.resize(), 600); });
    if (d.open) mapa(d);
  });

  // ---------- Reserva: una frase que arma el mensaje de WhatsApp
  const rp = e.$('#rp'), rd = e.$('#rd'), rh = e.$('#rh'), rb = e.$('#rb'), rn = e.$('#rn'), rm = e.$('#rm'), mes = e.$('.medida');
  const op = (v, t) => `<option value="${v}">${t}</option>`, h0 = ahora(), [ye, mo, da] = hoy();
  rp.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20].map(n => op(n, n === 1 ? '1 persona' : n + ' personas')).join('');
  rp.value = 2;
  const dias = [...Array(21)].map((_, k) => {
    const d = new Date(Date.UTC(ye, mo - 1, da + k)), f = o => d.toLocaleDateString('es-PE', { timeZone: 'UTC', ...o });
    const largo = f({ weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
    const corto = d.getUTCMonth() === mo - 1 ? f({ weekday: 'long' }) + ' ' + d.getUTCDate() : largo;
    return { largo, corto: (k === 0 ? 'hoy, ' : k === 1 ? 'mañana, ' : 'el ') + corto };
  });
  rd.innerHTML = dias.map((d, k) => op(k, d.corto)).join('');
  function arma() {
    const s = L[rl.value], antes = rh.value, horas = [];
    // sin mesas para hoy si ya es tarde, ni antes de que un local nuevo abra
    const desde = Math.min(Math.max(faltan(s), h0 > 16.4 ? 1 : 0), dias.length - 1);
    [...rd.options].forEach((o, k) => { o.disabled = k < desde; });
    if (+rd.value < desde) rd.value = desde;
    for (let h = s.de ?? 12; h <= (s.a ?? 18) - 1; h += .5) if (rd.value !== '0' || h > h0 + .5) horas.push(h);
    rh.innerHTML = horas.map(h => op(h, 'a las ' + hora(h > 12.5 ? h - 12 : h)).replace('a las 1:', 'a la 1:')).join('');
    if (horas.includes(+antes)) rh.value = antes; else if (horas.includes(13)) rh.value = 13;
    rb.lastElementChild.textContent = s.wa ? 'Reservar por WhatsApp' : 'Llamar al ' + s.tel;
    rb.firstElementChild.style.display = s.wa ? '' : 'none';
    rb.target = s.wa ? '_blank' : '_self';
    rn.textContent = s.wa ? `Se abre WhatsApp con este mensaje para ${s.n}. Tú decides si lo envías.` : `En ${s.n} se reserva por teléfono.`;
    const h = +rh.value, rato = h < 12 ? 'de la mañana' : h < 13 ? 'del mediodía' : 'de la tarde';
    const txt = `Hola, quiero reservar una mesa para ${rp.selectedOptions[0].text} en Moche ${s.n}${s.d ? ` (${s.d})` : ''}, el ${dias[rd.value].largo}, ${rh.selectedOptions[0].text} ${rato}.`;
    rm.textContent = txt; rm.parentElement.hidden = !s.wa;
    rb.href = s.wa ? `https://wa.me/${s.wa}?text=${encodeURIComponent(txt)}` : marcar(s.tel);
    ajusta();
  }
  /** Cada lista mide justo lo que mide su texto, para que la frase se lea como frase. */
  function ajusta() {
    e.$$('.pedido select').forEach(s => { mes.textContent = s.selectedOptions[0]?.text ?? ''; s.style.width = `min(100%, ${mes.offsetWidth + parseFloat(getComputedStyle(s).fontSize) * .62}px)`; });
  }
  e.on(e.$('.pedido'), 'change', arma);
  e.on(window, 'resize', ajusta);
  e.on(e.raiz, 'click', v => { const k = v.target.dataset?.l; if (k) { rl.value = k; arma(); } });
  // en celular, el botón flotante se aparta en la reserva, que ya tiene el suyo
  const flota = document.querySelector('.wa');
  e.ve(e.$('.reserva'), si => flota.classList.toggle('fuera', si));
  e.alSalir(() => flota.classList.remove('fuera'));
  const abierta = sedes.findIndex(d => d.open);
  if (abierta > 0) rl.value = abierta;
  arma();
  document.fonts.ready.then(ajusta);

  if (quieto) return;
  gsap.from(e.$('.sedes h1'), { yPercent: 40, opacity: 0, duration: .9, ease: 'expo.out', delay: .15 });
  gsap.from(sedes, { y: 46, opacity: 0, duration: .8, stagger: .07, ease: 'expo.out', delay: .25, clearProps: 'all' });
  gsap.fromTo(e.$('.sedes > img'), { scale: 1.12 }, { scale: 1, duration: 1.6, ease: 'expo.out' });
}
