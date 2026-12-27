// Los locales salen de contenido.json, que se llena desde el panel de Sanity con «npm run traer».
// n: nombre del local. d y sigla: su distrito, cuando el nombre no lo dice.
// de y a: hora de apertura y cierre. wa: celular para WhatsApp, con código de país.
// maps: nombre del local en Google Maps, cuando no basta con «Restaurante Moche». geo: latitud y longitud.
// foto: la del propio local, en public/img. abre: fecha de inauguración, si todavía no abre.
import contenido from './contenido.json';

export const { locales } = contenido;
export const { redes } = contenido.general;
export const distrito = l => l.d ?? l.n;
/** Nombre para listas cortas. La sigla evita confundir este Chacarilla con el de Surco. */
export const corto = l => (l.sigla ? `${l.n} (${l.sigla})` : l.n);
export const hora = h => `${Math.floor(h)}:${h % 1 ? '30' : '00'}`;
export const horario = l => l.de ? `Todos los días, de ${hora(l.de)} a ${hora(l.a)}` : 'Horario por confirmar';
export const marcar = t => 'tel:+51' + t.replace(/\D/g, '').replace(/^0/, '');
/** Fecha «2027-01-05» como «5 de enero». */
export const fecha = f => new Date(f + 'T12:00:00Z').toLocaleDateString('es-PE', { timeZone: 'UTC', day: 'numeric', month: 'long' });
const busca = l => encodeURIComponent(`${l.maps ?? 'Restaurante Moche'}, ${l.dir}, ${distrito(l)}, Lima, Perú`);
export const comoLlegar = l => `https://www.google.com/maps/search/?api=1&query=${busca(l)}`;
export const mapa = l => `https://www.google.com/maps?q=${busca(l)}&z=16&hl=es&output=embed`;
