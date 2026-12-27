// La carta sale de contenido.json, que se llena desde el panel de Sanity con «npm run traer».
// p: precio en soles, o una lista de [opción, precio]. Sin p, la web invita a consultarlo.
// i: foto en public/img. d: descripción. g: va en grande en el inicio.
import contenido from './contenido.json';

export const { secciones, foco } = contenido;
export const nota = contenido.general.notaCarta;
export const carta = secciones.flatMap(s => s.platos.map(p => ({ ...p, c: s.n, s: s.id })));
export const plato = id => carta.find(p => p.id === id);
/** Mensaje de WhatsApp para un plato: pedirlo o, si no tiene precio, preguntar por él. */
export const mensajeDe = p => (p.p ? `Hola, quisiera pedir ${p.n}.` : `Hola, ¿hoy tienen ${p.n}? ¿Qué precio tiene?`);

// Platos de la portada, del muro del inicio y los que se nombran al final del muro.
export const { portada, muro, otros } = contenido.inicio;
/** Filtro del inicio al que pertenece una sección. */
export const grupo = id => secciones.find(s => s.id === id).grupo ?? 'Fondos';
