import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { esESLocale } from '@sanity/locale-es-es';
import proyecto from './proyecto.json';
import { tipos, unicos } from './esquema/index.js';
import { menu } from './menu.js';

export default defineConfig({
  name: 'moche',
  title: 'Moche',
  ...proyecto,
  plugins: [structureTool({ title: 'Contenido', structure: menu }), esESLocale()],
  schema: {
    types: tipos,
    // «Inicio» y «Datos generales» son únicos: no salen en el botón de crear
    templates: t => t.filter(({ schemaType }) => !unicos.includes(schemaType)),
  },
  document: {
    actions: (a, { schemaType }) => (unicos.includes(schemaType) ? a.filter(({ action }) => !['unpublish', 'delete', 'duplicate'].includes(action)) : a),
  },
});
