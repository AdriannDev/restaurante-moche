// Piezas de schema.org que comparten las páginas: así Google sabe qué es Moche, dónde está y qué sirve.
import { locales, redes, distrito, hora, marcar, comoLlegar } from './locales.js';

export const url = ruta => new URL(ruta, import.meta.env.SITE).href;
const marca = { '@id': url('/#moche') };
const NOMBRE = 'Restaurante Moche';
// Lo que gasta cada persona según los clientes en Google Maps, de Chacarilla (40 a 60) a San Isidro (80 a 100).
const GASTO = 'S/ 40 a S/ 100 por persona';

export const empresa = [
  { '@type': 'WebSite', '@id': url('/#web'), url: url('/'), name: NOMBRE, alternateName: 'Moche', inLanguage: 'es-PE', publisher: marca },
  { '@type': 'Organization', ...marca, name: NOMBRE, url: url('/'), logo: url('/logo-560.webp'), foundingDate: '2004', founder: { '@type': 'Person', name: 'Carlos Arqueros' }, sameAs: Object.values(redes) },
];

export const restaurantes = locales.map(l => ({
  '@type': 'Restaurant',
  '@id': url(`/locales/#${l.id}`),
  url: url(`/locales/#${l.id}`),
  name: `${NOMBRE} ${l.n}`,
  parentOrganization: marca,
  image: [url('/compartir.jpg'), ...(l.foto ? [url(`/img/${l.foto}.webp`)] : [])],
  servesCuisine: ['Peruana', 'Trujillana', 'Criolla'],
  priceRange: GASTO,
  telephone: marcar(l.tel).slice(4),
  address: { '@type': 'PostalAddress', streetAddress: l.dir, addressLocality: distrito(l), addressRegion: 'Lima', addressCountry: 'PE' },
  geo: l.geo && { '@type': 'GeoCoordinates', latitude: l.geo[0], longitude: l.geo[1] },
  hasMap: comoLlegar(l),
  menu: url('/carta/'),
  hasMenu: { '@id': url('/carta/#carta') },
  acceptsReservations: true,
  openingHoursSpecification: l.de && {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: hora(l.de).padStart(5, '0'),
    closes: hora(l.a),
  },
}));

export const migas = (nombre, ruta) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Inicio', '/'], [nombre, ruta]].map(([name, r], k) => ({ '@type': 'ListItem', position: k + 1, name, item: url(r) })),
});
