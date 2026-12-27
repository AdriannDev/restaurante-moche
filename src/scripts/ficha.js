import { $, foto, quieto, abreWa } from './comun.js';
import { foco, mensajeDe } from '../data/carta.js';

const f = $('#ficha'), img = $('.ficha-foto');
let lista = [], k = 0, alAbrir, alCerrar;

function llena(n) {
  k = (n + lista.length) % lista.length;
  const p = lista[k];
  img.src = foto(p.i); img.alt = p.n; img.style.objectPosition = foco[p.i] ?? '';
  $('.ficha-c').textContent = p.c; $('#ficha-n').textContent = p.n; $('.ficha-d').textContent = p.d;
  $('.ficha-p').innerHTML = Array.isArray(p.p)
    ? `<ul class="ops">${p.p.map(([o, v]) => `<li><span>${o}</span><i class="puntos"></i><b>S/ ${v}</b></li>`).join('')}</ul>`
    : p.p ? `S/ ${p.p}` : 'Precio por consultar';
  $('[data-pedir]', f).textContent = p.p ? 'Pedir por WhatsApp' : 'Preguntar por WhatsApp';
}
/** La foto de origen crece hasta ocupar su sitio en la ventana. */
function cambia(hazlo, origen) {
  if (!document.startViewTransition || quieto) return hazlo();
  if (origen) origen.style.viewTransitionName = 'plato';
  document.startViewTransition(() => { if (origen) origen.style.viewTransitionName = ''; hazlo(); });
}
export function abreFicha(platos, n, origen) {
  lista = platos;
  cambia(() => { llena(n); f.showModal(); alAbrir?.(); }, origen);
}
export const cierraFicha = () => { if (f.open) f.close(); };

export function iniciaFicha({ abrir, cerrar }) {
  alAbrir = abrir; alCerrar = cerrar;
  $('.ficha-x').onclick = cierraFicha;
  f.onclick = e => { if (e.target === f) cierraFicha(); };
  f.addEventListener('close', () => alCerrar?.());
  f.querySelectorAll('[data-paso]').forEach(b => { b.onclick = () => cambia(() => llena(k + +b.dataset.paso)); });
  f.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) cambia(() => llena(k + d)); };
  $('[data-pedir]', f).onclick = () => { cierraFicha(); abreWa(mensajeDe(lista[k])); };
}
