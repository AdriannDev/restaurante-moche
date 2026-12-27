import { defineField, defineType } from 'sanity';
import { foto, obligatorio, orden, parrafo, texto } from './comun.js';

const precio = r => r.positive().precision(2);

export const plato = defineType({
  name: 'plato', title: 'Plato o bebida', type: 'document',
  fields: [
    texto('nombre', 'Nombre', { validation: r => r.required().max(60) }),
    defineField({
      name: 'precio', title: 'Precio en soles', type: 'number',
      description: 'Vacío, la web dice «Consultar».',
      hidden: ({ document }) => document?.opciones?.length > 0,
      validation: precio,
    }),
    defineField({
      name: 'opciones', title: 'Precios por opción', type: 'array',
      description: 'Solo si tiene varios precios, como medio plato y plato entero. Reemplazan al precio de arriba.',
      of: [{
        type: 'object', name: 'opcion',
        fields: [
          texto('nombre', 'Opción', { validation: obligatorio }),
          defineField({ name: 'precio', title: 'Precio en soles', type: 'number', validation: r => precio(r).required() }),
        ],
        preview: { select: { title: 'nombre', p: 'precio' }, prepare: ({ title, p }) => ({ title, subtitle: `S/ ${p ?? '?'}` }) },
      }],
    }),
    parrafo('descripcion', 'Descripción', { rows: 2, validation: r => r.max(140) }),
    foto('foto', 'Foto'),
    defineField({ name: 'grande', title: 'Foto grande en el inicio', type: 'boolean', initialValue: false }),
    defineField({ name: 'disponible', title: 'Mostrar en la web', type: 'boolean', description: 'Apágalo si no hay por unos días: el plato no se borra.', initialValue: true }),
  ],
  preview: {
    select: { nombre: 'nombre', precio: 'precio', opciones: 'opciones', media: 'foto', si: 'disponible' },
    prepare: ({ nombre, precio: p, opciones, media, si }) => {
      const o = Object.values(opciones ?? {}).map(x => x?.precio).filter(Boolean);
      return { title: nombre, media, subtitle: (si === false ? 'Oculto. ' : '') + (o.length ? `Desde S/ ${Math.min(...o)}` : p ? `S/ ${p}` : 'Consultar') };
    },
  },
});

export const seccion = defineType({
  name: 'seccion', title: 'Sección de la carta', type: 'document',
  fields: [
    texto('nombre', 'Nombre', { validation: obligatorio }),
    texto('corto', 'Nombre corto', { description: 'Para la pestaña, si el nombre es largo.' }),
    defineField({
      name: 'platos', title: 'Platos', type: 'array',
      description: 'Arrastra para cambiar el orden. Un plato solo sale en la carta si está en una sección.',
      of: [{ type: 'reference', to: [{ type: 'plato' }] }],
      validation: r => r.unique(),
    }),
    texto('grupo', 'Filtro del inicio', { options: { list: ['Entradas', 'Sopas', 'Fondos', 'Postres y bar'], layout: 'radio' }, initialValue: 'Fondos', validation: obligatorio }),
    texto('nota', 'Nota al final', { description: 'Por ejemplo, el aviso sobre bebidas alcohólicas.' }),
    orden,
    defineField({ name: 'clave', title: 'Dirección en la web', type: 'slug', description: 'La parte final del enlace. No la cambies si ya compartiste el enlace.', options: { source: 'nombre' }, validation: obligatorio }),
  ],
  preview: { select: { title: 'nombre' } },
});
