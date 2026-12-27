import { defineField } from 'sanity';

export const texto = (name, title, mas = {}) => defineField({ name, title, type: 'string', ...mas });
export const parrafo = (name, title, mas = {}) => defineField({ name, title, type: 'text', rows: 3, ...mas });
export const obligatorio = r => r.required();

/** Foto con recorte y punto de interés. Con alt: true pide además la descripción para quien no ve la foto. */
export const foto = (name, title, { alt, ...mas } = {}) => defineField({
  name, title, type: 'image',
  description: 'Usa «Recortar» para marcar la parte que siempre debe verse.',
  options: { hotspot: true, accept: 'image/jpeg,image/png,image/webp' },
  ...(alt && { fields: [texto('alt', 'Qué se ve en la foto', { description: 'Lo leen Google y las personas ciegas.', validation: obligatorio })] }),
  ...mas,
});

/** Lista de platos elegidos, en orden. Solo ofrece los que tienen foto. */
export const platos = (name, title, mas = {}) => defineField({
  name, title, type: 'array',
  of: [{ type: 'reference', to: [{ type: 'plato' }], options: { filter: 'defined(foto.asset) && disponible != false' } }],
  ...mas,
});

export const orden = defineField({ name: 'orden', title: 'Orden', type: 'number', description: 'Los números más bajos salen primero.', validation: r => r.required().integer().min(1) });
