// Carta completa, armada con las cartas impresas del restaurante que sus clientes fotografiaron en Google Maps:
//   entradas, ceviches, sopas y pescados: local de San Isidro, julio de 2026
//   segundos de la casa, carnes, pollo y pastas: San Isidro, diciembre de 2025
//   postres y bebidas: San Borja, febrero de 2025, y Miraflores, diciembre de 2024
// p: precio en soles, o una lista de [opción, precio]. Sin p: el plato sale en el Instagram del restaurante,
//    pero no en esas cartas, y la web invita a consultarlo.
// i: foto en public/img. d: descripción escrita para la web. g: va en grande en el inicio.
const pescado = (cojinova, corvina) => [['De cojinova', cojinova], ['De corvina', corvina]];

export const nota = 'Precios en soles. Cambian según el local: confírmalos al reservar.';
export const secciones = [
  {
    id: 'entradas', n: 'Entradas', platos: [
      { n: 'Causa limeña', p: [['De pollo', 30], ['De langostinos', 35], ['De pulpo', 38]], i: 'causa', d: 'Papa amarilla y palta. La de la foto lleva pulpo a la parrilla.' },
      { n: 'Causa trujillana', p: [['Con filete de cojinova', 49], ['Con filete de corvina', 59]], i: 'corvina', d: 'Pescado dorado sobre papa amarilla, con huevo, aceituna y su ceviche al lado.' },
      { n: 'Choncholí de pulpo', p: 45, i: 'chonchocli', d: 'Pulpo a la brasa, papas doradas y choclo.' },
      { n: 'Cóctel de langostinos', p: 49, i: 'coctel', d: 'Langostinos crocantes servidos en copa.' },
      { n: 'Hueveras fritas', p: 38, i: 'huevera', d: 'Con yuca, sarsa criolla y salsa de la casa.' },
      { n: 'Sangrecita', i: 'sangrecita', d: 'Con yucas doradas y sarsa criolla.' },
      { n: 'Papa a la huancaína', p: 25, d: 'En crema de ají amarillo y queso.' },
      { n: 'Leche de tigre', p: pescado(28, 35) },
      { n: 'Leche de tigre mixta', p: pescado(30, 38), d: 'Con pescado y mariscos.' },
      { n: 'Leche de tigre de la casa', p: pescado(30, 38), d: 'Con zarandaja, la menestra del norte.' },
      { n: 'Patita en fiambre', p: 38, d: 'Servida fría, con yucas y sarsa criolla.' },
      { n: 'Pulpo al olivo', p: 49, d: 'Láminas de pulpo en crema de aceituna.' },
      { n: 'Cangrejo reventado', p: 69, d: 'Picante de cangrejo con papas.' },
    ],
  },
  {
    id: 'ceviches', n: 'Ceviches y tiraditos', corto: 'Ceviches', platos: [
      { n: 'Ceviche de pescado', p: pescado(49, 79), i: 'cevichehd', d: 'Pescado fresco en limón, con cebolla roja, ají y culantro.' },
      { n: 'Ceviche carretillero', i: 'ceviche', d: 'Con chicharrón encima, choclo y camote.' },
      { n: 'Tiradito', p: pescado(59, 79), i: 'tiradito', d: 'Láminas finas que se bañan en leche de tigre al servir.' },
      { n: 'Ronda fría', p: [['Para 3, con cojinova', 89], ['Para 3, con corvina', 99], ['Para 4, con cojinova', 129], ['Para 4, con corvina', 149]], i: 'ronda', d: 'Ceviche, ceviche mixto y causa para compartir. La de 4 personas suma pulpo al olivo.' },
      { n: 'Ceviche mixto', p: pescado(59, 79), d: 'Pescado y mariscos.' },
      { n: 'Ceviche norteñazo', p: pescado(59, 79), d: 'Mixto, al estilo de Piura.' },
      { n: 'Manjar de los dioses', p: pescado(59, 79), d: 'Ceviche en copa, cortado como tiradito.' },
      { n: 'Tiradito tres ajíes', p: pescado(59, 79) },
      { n: 'Tiradito al natural con pulpo', p: pescado(59, 79) },
      { n: 'Ceviche de cangrejo', p: 69 },
      { n: 'Fuentes medianas', p: [['Ceviche de cojinova', 95], ['Ceviche mixto de cojinova', 99], ['Jalea mixta de cojinova', 99], ['Ceviche de corvina', 149], ['Ceviche mixto de corvina', 149], ['Jalea mixta de corvina', 149]], d: 'Para compartir.' },
    ],
  },
  {
    id: 'sopas', n: 'Sopas', platos: [
      { n: 'Shámbar', p: [['Plato entero', 35], ['Medio plato', 25]], i: 'shambar', d: 'Trigo, menestras y cerdo. La sopa de los lunes en Trujillo.' },
      { n: 'Chupe de langostinos', p: 55, i: 'chupe', g: 1, d: 'Cremoso, con queso fresco, papa, choclo y huevo.' },
      { n: 'Sopa a la minuta', p: 38, i: 'minuta', d: 'Lomo fino picado, fideo delgado y leche. Lista al momento.' },
      { n: 'Sopa criolla', p: 38, d: 'Con lomo fino, fideo, ají panca y huevo.' },
      { n: 'Chupe de pescado', p: pescado(55, 69) },
      { n: 'Chupe de camarones de río', p: 79 },
      { n: 'Parihuela', p: pescado(59, 79), d: 'Con pescado y mariscos.' },
      { n: 'Dieta de pollo', p: 35, d: 'Caldo ligero con pollo, verduras y fideo.' },
    ],
  },
  {
    id: 'casa', n: 'Segundos de la casa', corto: 'De la casa', platos: [
      { n: 'Arroz con pato', p: [['Con hueso', 59], ['Deshuesado', 65]], i: 'pato', g: 1, d: 'Arroz verde de culantro, pato tierno y sarsa criolla.' },
      { n: 'Cabrito a la norteña', p: [['Costilla y falda', 59], ['Pierna', 65], ['Deshuesado', 65]], i: 'cabrito', d: 'Con frejoles, arroz y yuca.' },
      { n: 'Cuy frito', p: 65, i: 'cuyfrito', d: 'Medio cuy de piel crocante, en ajiaco de papas.' },
      { n: 'Cuy guisado', p: 65, i: 'cuyguisado', d: 'Medio cuy en guiso espeso de papa amarilla, con arroz.' },
      { n: 'Cabrito al horno', i: 'cabritohorno', d: 'Dorado al horno con papas.' },
      { n: 'Frito trujillano', i: 'frito', d: 'Chancho, yucas sancochadas y sarsa criolla. El desayuno de los domingos.' },
      { n: 'Pato guisado', p: [['Con arroz y papa', 59], ['Con frejol', 65], ['Deshuesado', 69]] },
      { n: 'Seco de ternera', p: 59, d: 'Con arroz y frejol, o con tacu tacu.' },
      { n: 'Tacu tacu con cabrito', p: 69, d: 'También con cabrito deshuesado.' },
      { n: 'Lomito saltado con frejol', p: 59 },
      { n: 'Filete de corvina con arroz y frejol', p: 59 },
      { n: 'Chicharrón de cerdo con mote', p: 55 },
    ],
  },
  {
    id: 'mar', n: 'Pescados y mariscos', corto: 'Del mar', platos: [
      { n: 'Pulpo a la parrilla', i: 'pulpo', g: 1, d: 'Con vegetales salteados, en plancha caliente.' },
      { n: 'Arroz con mariscos', p: 59, i: 'arrozmar', d: 'Con pulpo, calamar y queso rallado.' },
      { n: 'Jalea mixta', p: pescado(65, 79), i: 'jalea', d: 'Pescado y mariscos crocantes, yuca y sarsa criolla.' },
      { n: 'Tacu tacu en salsa de mariscos', p: 59, i: 'tacutacu', d: 'Frejol y arroz dorados, bañados en salsa marinera.' },
      { n: 'Timbal de langostinos', p: 59, i: 'timbal', d: 'Fettuccini con langostinos, gratinado con queso.' },
      { n: 'Chaufa', p: [['De pescado', 49], ['De pescado y langostinos', 55], ['De mariscos', 55]], i: 'chaufa', d: 'Arroz al wok con cebolla china. El de la foto es de mariscos.' },
      { n: 'Filete en salsa de mariscos', i: 'filete', d: 'Pescado con langostinos, vegetales y papas.' },
      { n: 'Tacu tacu con pulpo', p: 69, d: 'Con pulpo a la parrilla y chimichurri.' },
      { n: 'Cau cau de mariscos', p: 55, d: 'Con papa y ají amarillo.' },
      { n: 'Tortilla de langostinos', p: 49 },
      { n: 'Chicharrón de pescado', p: pescado(55, 69), d: 'Con yuca frita.' },
      { n: 'Chicharrón de calamar', p: 55, d: 'Con yuca frita.' },
      { n: 'Sudado', p: [['De cojinova', 55], ['Mixto, de pescado y mariscos', 59], ['De corvina', 69]] },
      { n: 'Cojinova a la plancha', p: 49, d: 'Con arroz y ensalada, o con papas fritas.' },
      { n: 'Cojinova a la menier', p: 55 },
      { n: 'Cojinova en salsa de champiñones', p: 55 },
      { n: 'Corvina a la plancha', p: 69 },
      { n: 'Corvina a la parrilla', p: [['Con fettuccini al pesto', 69], ['Con fettuccini al Alfredo', 79]] },
      { n: 'Corvina a lo macho', p: 89 },
      { n: 'Pescado entero, frito o sudado', p: [['Cachema', 69], ['Cabrilla', 79], ['Chita', 89]], d: 'De 600 gramos.' },
      { n: 'Chita a lo macho', p: 99, d: 'Entera, de 600 gramos.' },
    ],
  },
  {
    id: 'carnes', n: 'Carnes, pollo y pastas', corto: 'Carnes', platos: [
      { n: 'Lomo saltado', p: 65, i: 'lomo', d: 'Lomo fino flameado al momento, con papas y arroz.' },
      { n: 'Lomo con fettuccini a la huancaína', p: 69, i: 'lomohuanca', d: 'Lomo fino y pasta en salsa huancaína.' },
      { n: 'Lomo fino a la parrilla', p: 69 },
      { n: 'Risotto andino con lomo a la parrilla', p: 69, d: 'Con huacatay y habas.' },
      { n: 'Risotto de la casa', p: 89, d: 'Con camarones y conchas de abanico.' },
      { n: 'Risotto', p: [['Con langostinos', 59], ['Con camarones de río', 79]] },
      { n: 'Fettuccini en salsa de mariscos', p: 55 },
      { n: 'Fettuccini al pesto con pollo a la parrilla', p: 49 },
      { n: 'Fettuccini al Alfredo', p: 39 },
      { n: 'Pollo a la plancha', p: 48, d: 'En crema al ajo, con vegetales salteados.' },
      { n: 'Suprema de pollo', p: 48, d: 'Con arroz y ensalada, o con papas fritas.' },
      { n: 'Milanesa de pollo', p: 45, d: 'Con arroz y papas fritas.' },
      { n: 'Chicharrón de pollo', p: 49, d: 'Con yucas doradas.' },
      { n: 'Saltado de pollo', p: 49, d: 'Con papas fritas.' },
      { n: 'Chaufa de pollo', p: 45 },
    ],
  },
  {
    id: 'postres', n: 'Postres', platos: [
      { n: 'Crema volteada', p: 16, i: 'crema', d: 'Bañada en caramelo.' },
      { n: 'Tres leches', p: 16 },
      { n: 'Milhojas de fresa', p: 16 },
      { n: 'Dulce de calabaza', p: 14 },
      { n: 'Durazno al jugo', p: 14 },
      { n: 'Helado', p: 14, d: 'Dos bolas.' },
      { n: 'Panqueque', p: [['Con manjar', 30], ['Con helado', 35]] },
    ],
  },
  {
    id: 'bar', n: 'Bar y bebidas', corto: 'Bar', nota: 'Tomar bebidas alcohólicas en exceso es dañino.', platos: [
      { n: 'Algarrobina', p: 25, i: 'algarrobina', d: 'El cóctel cremoso del norte.' },
      { n: 'Pisco sour', p: 23, i: 'pisco', d: 'Con su espuma y sus gotas de amargo.' },
      { n: 'Tropical Moche', i: 'tropical', d: 'El cóctel de la casa.' },
      { n: 'Moche Mule', i: 'cocteles', d: 'Cóctel de la casa con anís y hierbabuena.' },
      { n: 'Beso Norteño', i: 'cocteles', d: 'Cóctel de la casa con anís.' },
      { n: 'Chilcano de pisco', p: 23 },
      { n: 'Calientito', p: 22, d: 'Pisco con hierbas aromáticas.' },
      { n: 'Cócteles clásicos', p: [['Cuba libre', 22], ['Menta frappé', 22], ['Piña colada', 25], ['Daiquiri de durazno', 25], ['Huracán, de ron con piña y naranja', 25], ['Vodka tonic o con naranja', 25], ['Gin tonic o con ginger', 29]] },
      { n: 'Anís y whisky', p: [['Anís Nájar', 15], ['Anís del Mono', 20], ['Whisky etiqueta roja', 29], ['Whisky etiqueta negra', 35]] },
      { n: 'Chicha', p: [['Vaso', 8], ['Jarra chica', 25], ['Jarra grande', 30]] },
      { n: 'Cerveza', p: [['Pilsen, 305 ml', 10], ['Cusqueña, 310 ml', 12]], d: 'Cusqueña dorada, negra o de trigo.' },
      { n: 'Agua o gaseosa mediana', p: 7 },
      { n: 'Café', p: 10 },
      { n: 'Infusiones', p: 8, d: 'Té, anís o manzanilla.' },
    ],
  },
];

const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
export const carta = secciones.flatMap(s => s.platos.map(p => ({ ...p, id: slug(p.n), c: s.n, s: s.id })));
export const plato = i => carta.find(p => p.i === i);
/** Mensaje de WhatsApp para un plato: pedirlo o, si no tiene precio, preguntar por él. */
export const mensajeDe = p => (p.p ? `Hola, quisiera pedir ${p.n}.` : `Hola, ¿hoy tienen ${p.n}? ¿Qué precio tiene?`);

// Qué parte de cada foto debe quedar siempre a la vista.
export const foco = {
  pato: '50% 62%', pulpo: '52% 46%', shambar: '48% 62%', chupe: '45% 54%', cabrito: '78% 56%', causa: '40% 60%',
  corvina: '50% 42%', minuta: '50% 40%', ceviche: '50% 68%', cevichehd: '50% 50%', tiradito: '60% 50%', ronda: '50% 62%',
  lomo: '50% 60%', lomohuanca: '40% 50%', arrozmar: '55% 50%', cuyfrito: '50% 60%', cuyguisado: '50% 60%', coctel: '50% 40%',
  tropical: '50% 40%', cocteles: '42% 50%', crema: '50% 55%', pisco: '50% 50%', algarrobina: '50% 45%', huevera: '50% 55%',
  chonchocli: '50% 55%', frito: '55% 45%', timbal: '50% 45%', sangrecita: '50% 55%', filete: '40% 60%', fuego: '66% 60%', chef: '50% 45%',
};

export const portada = ['pato', 'pulpo', 'shambar', 'chupe', 'cabrito', 'causa'];
// Orden del muro en el inicio. Los tres con g: 1 van en grande.
export const muro = [
  'pato', 'causa', 'ceviche',
  'minuta', 'cabrito', 'ronda', 'tropical',
  'corvina', 'lomo', 'pulpo',
  'cuyfrito', 'tiradito', 'arrozmar', 'chonchocli',
  'chupe', 'lomohuanca', 'coctel',
  'huevera', 'shambar', 'crema', 'pisco',
];
// Los que se nombran al final del muro.
export const otros = ['frito', 'timbal', 'sangrecita', 'tacutacu', 'cabritohorno', 'cuyguisado', 'jalea', 'algarrobina'];
export const grupo = s => ({ entradas: 'Entradas', ceviches: 'Entradas', sopas: 'Sopas', postres: 'Postres y bar', bar: 'Postres y bar' })[s] ?? 'Fondos';
