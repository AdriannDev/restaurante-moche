/** Menú de la izquierda del panel. */
export const menu = S => {
  const unico = (id, titulo) => S.listItem().id(id).title(titulo).child(S.document().schemaType(id).documentId(id).title(titulo));
  const lista = (tipo, titulo, campo = 'orden') => S.listItem().id(tipo).title(titulo).schemaType(tipo)
    .child(S.documentTypeList(tipo).title(titulo).defaultOrdering([{ field: campo, direction: 'asc' }]));
  return S.list().title('Contenido').items([
    lista('seccion', 'Carta por secciones'),
    lista('plato', 'Todos los platos', 'nombre'),
    S.divider(),
    lista('local', 'Locales'),
    lista('banner', 'Banners'),
    S.divider(),
    unico('inicio', 'Página de inicio'),
    unico('general', 'Datos generales'),
  ]);
};
