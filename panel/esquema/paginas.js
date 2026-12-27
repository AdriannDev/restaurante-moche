import { defineArrayMember, defineField, defineType } from 'sanity';
import { foto, obligatorio, orden, parrafo, platos, texto } from './comun.js';

const fecha = (name, title, mas) => defineField({ name, title, type: 'date', options: { dateFormat: 'DD/MM/YYYY' }, ...mas });

export const banner = defineType({
  name: 'banner', title: 'Banner', type: 'document',
  description: 'Sale en el inicio, debajo de la portada.',
  fields: [
    texto('titulo', 'Título', { validation: r => r.required().max(70) }),
    parrafo('texto', 'Texto', { validation: r => r.max(240) }),
    foto('foto', 'Foto', { alt: true }),
    texto('boton', 'Texto del botón', { description: 'Vacío, sale sin botón.' }),
    texto('destino', 'El botón lleva a', {
      options: { list: [{ title: 'La carta', value: '/carta/' }, { title: 'Reservar', value: '/locales/#reserva' }, { title: 'Locales', value: '/locales/' }, { title: 'Otra página', value: 'otra' }] },
      hidden: ({ document }) => !document?.boton,
      validation: r => r.custom((v, { document: d }) => (d?.boton && !v ? 'Elige a dónde lleva.' : true)),
    }),
    defineField({
      name: 'url', title: 'Dirección de la otra página', type: 'url',
      hidden: ({ document }) => document?.destino !== 'otra',
      validation: r => r.uri({ scheme: ['https'] }).custom((v, { document: d }) => (d?.destino === 'otra' && !v ? 'Pega la dirección.' : true)),
    }),
    fecha('desde', 'Se muestra desde', { description: 'Vacío, sale desde que lo publicas.' }),
    fecha('hasta', 'Se muestra hasta', { description: 'Incluye ese día. Vacío, se queda hasta que lo apagues.', validation: r => r.custom((v, { document: d }) => (v && d?.desde && v < d.desde ? 'Es antes de la fecha de inicio.' : true)) }),
    defineField({ name: 'visible', title: 'Mostrar en la web', type: 'boolean', initialValue: true }),
    { ...orden, initialValue: 1 },
  ],
  preview: {
    select: { title: 'titulo', media: 'foto', desde: 'desde', hasta: 'hasta', si: 'visible' },
    prepare: ({ title, media, desde, hasta, si }) => ({ title, media, subtitle: si === false ? 'Oculto' : [desde && `desde ${desde}`, hasta && `hasta ${hasta}`].filter(Boolean).join(' ') || 'Siempre visible' }),
  },
});

export const inicio = defineType({
  name: 'inicio', title: 'Página de inicio', type: 'document',
  groups: [
    { name: 'portada', title: 'Portada', default: true }, { name: 'historia', title: 'Historia' }, { name: 'carta', title: 'Carta' },
    { name: 'fuego', title: 'Fuego' }, { name: 'postre', title: 'Postres' }, { name: 'locales', title: 'Locales' },
  ],
  fields: [
    texto('titulo', 'Título de la portada', { group: 'portada', validation: r => r.required().max(50) }),
    platos('portada', 'Platos de la portada', { group: 'portada', description: 'Sus fotos llenan la pantalla. Los lunes empieza por el shámbar, si está.', validation: r => r.required().min(3).max(6).unique() }),

    defineField({
      name: 'frase', title: 'Frase con fotos', type: 'array', group: 'historia',
      description: 'Las fotos van dentro del texto: ponlas con el botón de imagen.',
      of: [defineArrayMember({
        type: 'block', styles: [{ title: 'Normal', value: 'normal' }], lists: [], marks: { decorators: [], annotations: [] },
        of: [defineArrayMember({ type: 'image', title: 'Foto', options: { hotspot: true } })],
      })],
      validation: obligatorio,
    }),
    foto('historiaFoto', 'Foto de la historia', { group: 'historia', alt: true, validation: obligatorio }),
    parrafo('relato', 'Historia', { group: 'historia', rows: 6, validation: r => r.required().max(600) }),
    parrafo('cita', 'Cita', { group: 'historia', description: 'Sin comillas: la web las pone. Vacía, no sale.' }),
    texto('citaAutor', 'Quién lo dijo', { group: 'historia' }),

    platos('muro', 'Fotos de la carta en el inicio', { group: 'carta', description: 'Van en este orden. Las tres marcadas como «Foto grande» ocupan más espacio.', validation: r => r.required().min(6).unique() }),
    platos('otros', 'También en la carta', { group: 'carta', description: 'Los que se nombran después de las fotos.', validation: r => r.required().min(2).unique() }),

    texto('fuegoTitulo', 'Título', { group: 'fuego', validation: obligatorio }),
    parrafo('fuegoTexto', 'Texto', { group: 'fuego', validation: obligatorio }),
    foto('fuegoFoto', 'Foto de la cocina', { group: 'fuego', alt: true, validation: obligatorio }),
    foto('fuegoPlato', 'Foto del plato', { group: 'fuego', alt: true, validation: obligatorio }),

    texto('postreTitulo', 'Título', { group: 'postre', validation: obligatorio }),
    parrafo('postreTexto', 'Texto', { group: 'postre', validation: obligatorio }),
    defineField({
      name: 'postreFotos', title: 'Las tres fotos', type: 'array', group: 'postre',
      of: [{ ...foto('postre', 'Foto', { alt: true }), fields: [texto('nombre', 'Nombre', { validation: obligatorio }), texto('alt', 'Qué se ve en la foto', { validation: obligatorio })] }],
      validation: r => r.required().length(3),
    }),

    texto('localesTitulo', 'Título', { group: 'locales', validation: obligatorio }),
    parrafo('localesTexto', 'Texto', { group: 'locales', validation: obligatorio }),
    foto('localesFoto', 'Foto', { group: 'locales', alt: true, validation: obligatorio }),
  ],
  preview: { prepare: () => ({ title: 'Página de inicio' }) },
});

export const general = defineType({
  name: 'general', title: 'Datos generales', type: 'document',
  fields: [
    texto('lema', 'Lema del pie de página', { validation: obligatorio }),
    texto('notaCarta', 'Nota sobre los precios', { validation: obligatorio }),
    foto('fotoLocales', 'Foto de la página de locales', { alt: true, validation: obligatorio }),
    defineField({ name: 'instagram', title: 'Instagram', type: 'url', validation: obligatorio }),
    defineField({ name: 'facebook', title: 'Facebook', type: 'url', validation: obligatorio }),
  ],
  preview: { prepare: () => ({ title: 'Datos generales' }) },
});
