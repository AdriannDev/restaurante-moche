import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { arma, consulta } from '../traer.mjs';
import { documentos, responde } from './sanity.mjs';

const guardado = JSON.parse(fs.readFileSync(new URL('../src/data/contenido.json', import.meta.url)));
const HOY = '2027-01-10';
const trae = async (cambia = () => {}) => { const d = documentos(); cambia(id => d.find(x => x._id === id), d); return arma(await responde(consulta, d), HOY).contenido; };
/** Sin la marca que cada foto lleva al final del nombre ni el encuadre, que tiene su propia prueba. */
const llano = c => JSON.parse(JSON.stringify(c, (k, v) => (k === 'pos' || k === 'foco' ? undefined : typeof v === 'string' ? v.replace(/-f[0-9a-f]{7}$/, '') : v)));

test('lo que se carga en Sanity vuelve igual a la web', async () => {
  const c = await trae();
  assert.deepEqual(llano(c), llano(guardado));
  const foco = Object.fromEntries(Object.entries(c.foco).map(([k, v]) => [k.replace(/-f[0-9a-f]{7}$/, ''), v]));
  for (const [k, v] of Object.entries(foco)) assert.equal(v, guardado.foco[k] ?? '50% 50%', k);
  assert.equal(foco.fuego, '66% 60%');
  assert.equal(c.general.fotoLocales.pos, '50% 24%');
  assert.equal(c.inicio.locales.foto.pos, '50% 30%');
});

test('un precio nuevo llega a la carta y un plato oculto sale de todos lados', async () => {
  const c = await trae(doc => { doc('plato-lomo-saltado').precio = 72; doc('plato-arroz-con-pato').disponible = false; });
  const platos = c.secciones.flatMap(s => s.platos);
  assert.equal(platos.find(p => p.id === 'lomo-saltado').p, 72);
  assert.ok(!platos.some(p => p.id === 'arroz-con-pato'));
  assert.ok(!c.inicio.portada.includes('arroz-con-pato') && !c.inicio.muro.includes('arroz-con-pato'));
});

test('un local nuevo guarda su inauguración y su número', async () => {
  const c = await trae((doc, d) => d.push({ _id: 'x', _type: 'local', nombre: 'Surco', direccion: 'Av. Uno 1', telefono: '999888777', whatsapp: '911 222 333', inauguracion: '2027-02-01', abre: 12, cierra: 17, orden: 9 }));
  assert.deepEqual(c.locales.at(-1), { id: 'surco', n: 'Surco', dir: 'Av. Uno 1', de: 12, a: 17, abre: '2027-02-01', tel: '999 888 777', wa: '51911222333' });
});

test('los banners vencidos u ocultos no salen y el botón necesita destino', async () => {
  const c = await trae((doc, d) => d.push(
    { _id: 'b1', _type: 'banner', titulo: 'Vencido', hasta: '2027-01-09', orden: 1 }, { _id: 'b2', _type: 'banner', titulo: 'Oculto', visible: false, orden: 2 },
    { _id: 'b3', _type: 'banner', titulo: 'Sigue', hasta: HOY, boton: 'Ver', destino: '/carta/', orden: 3 }, { _id: 'b4', _type: 'banner', titulo: 'Sin destino', boton: 'Ver', orden: 4 }));
  assert.deepEqual(c.banners, [{ titulo: 'Sigue', boton: 'Ver', enlace: '/carta/', hasta: HOY }, { titulo: 'Sin destino' }]);
});

test('al recortar una foto cambian su nombre y su encuadre', async () => {
  const antes = await trae(), c = await trae(doc => { const f = doc('plato-lomo-saltado').foto; f.crop = { left: .2, right: .2, top: 0, bottom: 0 }; f.hotspot = { x: .35, y: .5 }; });
  const i = x => x.secciones.flatMap(s => s.platos).find(p => p.id === 'lomo-saltado').i;
  assert.notEqual(i(antes), i(c));
  assert.equal(c.foco[i(c)], '25% 50%');
});

test('dos platos con el mismo nombre tienen enlaces distintos y no pasa código', async () => {
  const c = await trae((doc, d) => { d.push({ _id: 'p2', _type: 'plato', nombre: 'Lomo <b>saltado</b>' }, { _id: 'p3', _type: 'plato', nombre: 'Lomo saltado' }); doc('seccion-carnes').platos.push({ _ref: 'p2' }, { _ref: 'p3' }); });
  const n = c.secciones.find(s => s.id === 'carnes').platos.slice(-2);
  assert.equal(n[0].n, 'Lomo bsaltado/b');
  assert.equal(n[1].id, 'lomo-saltado-2');
});

test('avisa si falta algo indispensable', async () => {
  await assert.rejects(trae(doc => { delete doc('inicio').fuegoFoto; }), /foto de la cocina/);
});
