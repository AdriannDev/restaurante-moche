// n: nombre del local. d y sigla: su distrito, cuando el nombre no lo dice.
// de y a: hora de apertura y cierre. wa: celular para WhatsApp, con código de país.
// maps: nombre del local en Google Maps, cuando no basta con «Restaurante Moche». geo: latitud y longitud.
// foto: la del propio local, en public/img.
// De dónde sale cada uno (falta que el restaurante los confirme):
//   Miraflores: Instagram del restaurante. San Isidro: Google Maps. San Borja: su carta impresa y Google Maps.
//   San Carlos: Google Maps y, para el WhatsApp, su carta impresa de marzo de 2024.
//   Chacarilla: Google Maps y su carta impresa de marzo de 2025.
const SJL = { d: 'San Juan de Lurigancho', sigla: 'SJL' };
export const locales = [
  { id: 'miraflores', n: 'Miraflores', dir: 'Av. República de Panamá 6451', geo: [-12.12942, -77.01785], de: 12, a: 18, tel: '908 855 116', fijo: '01 504 2786', wa: '51908855116', foto: 'local' },
  { id: 'san-isidro', n: 'San Isidro', dir: 'Av. Dos de Mayo 533', geo: [-12.09144, -77.03744], de: 11, a: 18, tel: '970 774 358', wa: '51970774358' },
  { id: 'san-borja', n: 'San Borja', dir: 'Av. San Luis 2203', geo: [-12.09363, -76.99545], de: 11.5, a: 18, tel: '955 182 303', fijo: '01 226 1819', wa: '51955182303' },
  { id: 'san-carlos', n: 'San Carlos', ...SJL, dir: 'Av. Próceres de la Independencia 2721', maps: 'Restaurante Moche - San Carlos', geo: [-11.98623, -77.00774], de: 11.5, a: 18, tel: '955 154 712', fijo: '01 388 4994', wa: '51955154712' },
  { id: 'chacarilla', n: 'Chacarilla', ...SJL, dir: 'Av. Próceres de la Independencia 665', maps: 'Restaurante Moche Chacarilla', geo: [-12.02069, -77.00561], de: 12, a: 18, tel: '955 213 786', wa: '51955213786' },
];
export const distrito = l => l.d ?? l.n;
/** Nombre para listas cortas. La sigla evita confundir este Chacarilla con el de Surco. */
export const corto = l => (l.sigla ? `${l.n} (${l.sigla})` : l.n);
export const hora = h => `${Math.floor(h)}:${h % 1 ? '30' : '00'}`;
export const horario = l => l.de ? `Todos los días, de ${hora(l.de)} a ${hora(l.a)}` : 'Horario por confirmar';
export const marcar = t => 'tel:+51' + t.replace(/\D/g, '').replace(/^0/, '');
const busca = l => encodeURIComponent(`${l.maps ?? 'Restaurante Moche'}, ${l.dir}, ${distrito(l)}, Lima, Perú`);
export const comoLlegar = l => `https://www.google.com/maps/search/?api=1&query=${busca(l)}`;
export const mapa = l => `https://www.google.com/maps?q=${busca(l)}&z=16&hl=es&output=embed`;

export const redes = {
  instagram: 'https://www.instagram.com/restaurantemoche/',
  facebook: 'https://www.facebook.com/restaurantesmoche/',
};
