// de y a: hora de apertura y cierre. wa: celular para WhatsApp, con código de país.
// maps: nombre del local en Google Maps, cuando no basta con «Restaurante Moche».
// Miraflores: Instagram del restaurante. San Isidro y San Juan de Lurigancho: Google Maps.
// San Borja: su carta impresa y Google Maps. Falta que el restaurante los confirme.
export const locales = [
  { id: 'miraflores', n: 'Miraflores', dir: 'Av. República de Panamá 6451', de: 12, a: 18, tel: '908 855 116', fijo: '01 504 2786', wa: '51908855116' },
  { id: 'san-isidro', n: 'San Isidro', dir: 'Av. Dos de Mayo 533', de: 11, a: 18, tel: '970 774 358', wa: '51970774358' },
  { id: 'san-borja', n: 'San Borja', dir: 'Av. San Luis 2203', de: 11.5, a: 18, tel: '955 182 303', fijo: '01 226 1819', wa: '51955182303' },
  { id: 'san-juan-de-lurigancho', n: 'San Juan de Lurigancho', dir: 'Av. Próceres de la Independencia 2721', maps: 'Restaurante Moche - San Carlos', de: 11.5, a: 18, tel: '01 388 4994' },
];
export const hora = h => `${Math.floor(h)}:${h % 1 ? '30' : '00'}`;
export const horario = l => l.de ? `Todos los días, de ${hora(l.de)} a ${hora(l.a)}` : 'Horario por confirmar';
export const marcar = t => 'tel:+51' + t.replace(/\D/g, '').replace(/^0/, '');
const busca = l => encodeURIComponent(`${l.maps ?? 'Restaurante Moche'}, ${l.dir}, ${l.n}, Lima, Perú`);
export const comoLlegar = l => `https://www.google.com/maps/search/?api=1&query=${busca(l)}`;
export const mapa = l => `https://www.google.com/maps?q=${busca(l)}&z=16&hl=es&output=embed`;

export const redes = {
  instagram: 'https://www.instagram.com/restaurantemoche/',
  facebook: 'https://www.facebook.com/restaurantesmoche/',
};
