// Catálogo de INDICADORES que una regla del recomendador puede usar.
// Es una lista blanca: el servidor solo acepta estas claves (la base de datos
// también las revisa con un CHECK en la tabla `reglas`).
//   sentido 'mayor' = cuanto más alto, mejor   (ej. rendimiento)
//   sentido 'menor' = cuanto más bajo, mejor   (ej. robos)
const INDICADORES = {
  rendimiento_pct: { nombre: 'Rendimiento de la inversión a 36 meses', unidad: '%', sentido: 'mayor' },
  utilidad_36: { nombre: 'Utilidad esperada por equipo en 36 meses', unidad: '$', sentido: 'mayor' },
  tarifa_media: { nombre: 'Tarifa mensual media', unidad: '$', sentido: 'mayor' },
  meses_recuperacion: { nombre: 'Meses para recuperar el costo de compra', unidad: 'meses', sentido: 'menor' },
  robos_por_100: { nombre: 'Robos por cada 100 equipos', unidad: 'robos', sentido: 'menor' },
  garantias_por_100: { nombre: 'Garantías por cada 100 equipos', unidad: 'casos', sentido: 'menor' },
  perdida_garantia_por_equipo: { nombre: 'Pérdida por garantías no cubiertas, por equipo', unidad: '$', sentido: 'menor' },
  mantenimiento_por_equipo: { nombre: 'Costo de mantenimiento por equipo', unidad: '$', sentido: 'menor' },
  reclamos_por_100: { nombre: 'Reclamos de clientes por cada 100 equipos', unidad: 'reclamos', sentido: 'menor' },
  pct_vencido: { nombre: '% de los equipos activos que ya vencieron', unidad: '%', sentido: 'menor' },
  equipos: { nombre: 'Equipos comprados de ese modelo (tamaño de la muestra)', unidad: 'equipos', sentido: 'mayor' },
};

// Lista { id, nombre } para el dropdown del formulario de reglas
function opciones() {
  return Object.entries(INDICADORES).map(([id, indicador]) => ({ id, nombre: indicador.nombre }));
}

// Texto de ayuda que aparece en el formulario al elegir un indicador
function describir(clave) {
  const indicador = INDICADORES[clave];
  if (!indicador) return null;
  const mejor = indicador.sentido === 'mayor' ? 'MÁS ALTO es mejor' : 'MÁS BAJO es mejor';
  const limite = indicador.sentido === 'mayor'
    ? 'El límite es un MÍNIMO: se descarta el modelo que quede por debajo.'
    : 'El límite es un MÁXIMO: se descarta el modelo que lo pase.';
  return `${indicador.nombre} (${indicador.unidad}): ${mejor}. ${limite}`;
}

module.exports = { INDICADORES, opciones, describir };