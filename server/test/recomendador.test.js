// PRUEBAS AUTOMÁTICAS del recomendador. Se corren con:  npm test
// Usan datos inventados (3 modelos y 3 reglas) cuyo resultado se puede calcular a mano,
// así se comprueba que el motor hace exactamente lo que dice el manual.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { recomendar, filtrar, puntuar, porcentajeSobre } = require('../src/services/recomendador');

// Tres modelos de laptop inventados
const MODELOS = [
  { modelo_id: 1, modelo: 'Alfa', marca: 'X', equipos: 50, rendimiento_pct: 100, robos_por_100: 2, utilidad_36: 1000, vencidos: 3, por_vencer: 1 },
  { modelo_id: 2, modelo: 'Beta', marca: 'Y', equipos: 40, rendimiento_pct: 150, robos_por_100: 8, utilidad_36: 1200, vencidos: 0, por_vencer: 0 },
  { modelo_id: 3, modelo: 'Gama', marca: 'Z', equipos: 3, rendimiento_pct: 200, robos_por_100: 0, utilidad_36: 1500, vencidos: 2, por_vencer: 0 },
];

// Tres reglas: dos dan puntos (60 % + 40 %) y una solo descarta (mínimo 5 equipos)
const REGLAS = [
  { id: 1, nombre: 'Rendimiento', indicador: 'rendimiento_pct', peso: 60, limite: null },
  { id: 2, nombre: 'Robos', indicador: 'robos_por_100', peso: 40, limite: null },
  { id: 3, nombre: 'Muestra', indicador: 'equipos', peso: 0, limite: 5 },
];

test('porcentajeSobre: 120 frente a 100 es 20 % más', () => {
  assert.equal(porcentajeSobre(120, 100), 20);
  assert.equal(porcentajeSobre(80, 100), -20);
  assert.equal(porcentajeSobre(5, 0), null); // no se divide para cero
});

test('filtrar: Gama se descarta por tener menos de 5 equipos', () => {
  const { candidatos, descartados } = filtrar(MODELOS, REGLAS);
  assert.deepEqual(candidatos.map((c) => c.modelo), ['Alfa', 'Beta']);
  assert.equal(descartados[0].modelo, 'Gama');
  assert.match(descartados[0].motivos[0], /Muestra: 3 equipos, por debajo del mínimo de 5/);
});

test('puntuar: suma ponderada con normalización min-max', () => {
  const { candidatos } = filtrar(MODELOS, REGLAS);
  const ranking = puntuar(candidatos, REGLAS);
  // Rendimiento: Alfa 100 (nota 0), Beta 150 (nota 1). Robos (menos es mejor): Alfa 2 (nota 1), Beta 8 (nota 0)
  // Alfa = 0 x 60 + 1 x 40 = 40 puntos;  Beta = 1 x 60 + 0 x 40 = 60 puntos
  assert.equal(ranking[0].modelo, 'Beta');
  assert.equal(ranking[0].puntaje, 60);
  assert.equal(ranking[1].puntaje, 40);
  assert.equal(ranking[0].puesto, 1);
});

test('recomendar: ganador, % que rinde más, alternativa y reemplazos', () => {
  const r = recomendar(MODELOS, REGLAS, 1); // el usuario hoy tiene Alfa
  assert.equal(r.ganador.modelo, 'Beta');
  assert.equal(r.resumen.supera_a, 1);
  // Beta rinde (60 - 40) / 40 = 50 % más en puntaje y (1200 - 1000) / 1000 = 20 % más en utilidad
  assert.equal(r.alternativa.puntaje_mas_pct, 50);
  assert.equal(r.alternativa.utilidad_mas_pct, 20);
  assert.deepEqual(r.alternativa.gana_en, ['Rendimiento']);
  assert.deepEqual(r.alternativa.pierde_en, ['Robos']);
  // Alfa tiene 4 equipos por vencer: cambiarlos por Beta deja 200 x 4 = 800 más
  const alfa = r.reemplazos.find((x) => x.modelo === 'Alfa');
  assert.equal(alfa.utilidad_extra_total, 800);
  // Gama (descartado) deja más dinero que Beta: se reemplaza por riesgo
  const gama = r.reemplazos.find((x) => x.modelo === 'Gama');
  assert.match(gama.decision, /por riesgo/);
});

test('robustez: quitando una regla a la vez, ¿quién gana?', () => {
  const r = recomendar(MODELOS, REGLAS);
  // Sin "Rendimiento" gana Alfa (menos robos); sin "Robos" gana Beta -> 1 de 2 = no robusta
  assert.equal(r.robustez.total, 2);
  assert.equal(r.robustez.se_mantiene, 1);
  assert.equal(r.robustez.robusta, false);
});

test('sin reglas con peso no hay ganador', () => {
  const r = recomendar(MODELOS, [REGLAS[2]]);
  assert.equal(r.ganador, null);
});