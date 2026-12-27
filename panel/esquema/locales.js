import { defineField, defineType } from 'sanity';
import { foto, obligatorio, orden, texto } from './comun.js';

const horas = [...Array(37)].map((_, k) => 6 + k / 2).map(h => {
  const n = Math.floor(h) % 24;
  return { value: h, title: `${n % 12 || 12}:${h % 1 ? '30' : '00'} ${n < 12 ? 'a. m.' : 'p. m.'}` };
});
const hora = (name, title, mas) => defineField({ name, title, type: 'number', options: { list: horas }, ...mas });
const celular = r => r.regex(/^9(\s?\d){8}$/, { name: 'celular de 9 números' });

export const local = defineType({
  name: 'local', title: 'Local', type: 'document',
  groups: [{ name: 'datos', title: 'Datos', default: true }, { name: 'mapa', title: 'Mapa y web' }],
  fields: [
    texto('nombre', 'Nombre', { group: 'datos', validation: obligatorio }),
    texto('direccion', 'Dirección', { group: 'datos', description: 'Sin el distrito.', validation: obligatorio }),
    texto('distrito', 'Distrito', { group: 'datos', description: 'Solo si el nombre del local no es el del distrito.' }),
    texto('sigla', 'Distrito abreviado', { group: 'datos', description: 'Como SJL. Sale junto al nombre en las listas cortas.' }),
    texto('telefono', 'Celular', { group: 'datos', validation: r => celular(r).required() }),
    defineField({ name: 'conWhatsapp', title: 'Recibe reservas por WhatsApp', type: 'boolean', group: 'datos', description: 'Apagado, la web invita a llamar.', initialValue: true }),
    texto('whatsapp', 'Otro número de WhatsApp', { group: 'datos', description: 'Solo si no es el mismo celular.', hidden: ({ document }) => document?.conWhatsapp === false, validation: celular }),
    texto('fijo', 'Teléfono fijo', { group: 'datos', description: 'Con el 01.', validation: r => r.regex(/^01(\s?\d){7}$/, { name: 'fijo de Lima con 01' }) }),
    hora('abre', 'Abre a las', { group: 'datos', description: 'El horario vale para todos los días.' }),
    hora('cierra', 'Cierra a las', {
      group: 'datos',
      validation: r => r.custom((v, { document: d }) => (Boolean(v) !== Boolean(d?.abre) ? 'Pon las dos horas o ninguna.' : v && v <= d.abre ? 'Debe cerrar después de abrir.' : true)),
    }),
    defineField({ name: 'inauguracion', title: 'Fecha de inauguración', type: 'date', group: 'datos', description: 'Solo para un local nuevo. Hasta ese día la web dice cuándo abre y no ofrece reservas antes.', options: { dateFormat: 'DD/MM/YYYY' } }),
    defineField({ name: 'visible', title: 'Mostrar en la web', type: 'boolean', group: 'datos', initialValue: true }),
    { ...orden, group: 'datos' },
    texto('maps', 'Nombre en Google Maps', { group: 'mapa', description: 'Tal como aparece en Maps, para que el botón «Cómo llegar» acierte.' }),
    defineField({ name: 'ubicacion', title: 'Ubicación exacta', type: 'geopoint', group: 'mapa' }),
    foto('foto', 'Foto del local', { group: 'mapa', description: 'La usa Google al mostrar el restaurante.' }),
    defineField({ name: 'clave', title: 'Dirección en la web', type: 'slug', group: 'mapa', description: 'La parte final del enlace. No la cambies si ya compartiste el enlace.', options: { source: 'nombre' }, validation: obligatorio }),
  ],
  preview: { select: { title: 'nombre', subtitle: 'direccion', media: 'foto' } },
});
