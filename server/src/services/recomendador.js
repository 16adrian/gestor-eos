// SERVICIO del core: el RECOMENDADOR POR REGLAS.
// Recibe los indicadores de cada modelo (calculados en SQL por recomendadorModel.js)
// y las reglas de la tabla `reglas`, y hace 6 pasos:
//   1. filtrar     -> descarta los modelos que no cumplen el límite de alguna regla
//   2. puntuar     -> pone a cada modelo un puntaje de 0 a 100 (suma ponderada)
//   3. comparar    -> dice en qué gana el mejor a cada uno y cuánto % rinde más
//   4. robustez    -> repite el cálculo quitando una regla a la vez: ¿sigue ganando?
//   5. reemplazos  -> sugiere con qué reemplazar los equipos que vencen
//   6. recomendar  -> junta todo en la respuesta del API
// Son funciones "puras": no leen la base de datos, solo calculan. Por eso se
// pueden probar con datos inventados (ver server/test/recomendador.test.js).
const { INDICADORES } = require('./indicadores');

// Redondea a `decimales` cifras; si no hay número, devuelve null
function redondear(numero, decimales = 1) {
  if (numero === null || numero === undefined || Number.isNaN(numero)) return null;
  const factor = 10 ** decimales;
  return Math.round(numero * factor) / factor;
}

// ¿El valor está vacío o no es un número?
function sinDato(valor) {
  return valor === null || valor === undefined || Number.isNaN(Number(valor));
}

// Cuánto % supera `a` a `b`:  (a - b) / |b| x 100.   Ej.: 120 frente a 100 -> 20
function porcentajeSobre(a, b) {
  if (sinDato(a) || sinDato(b) || Number(b) === 0) return null;
  return redondear(((a - b) / Math.abs(b)) * 100);
}

// ---------------------------------------------------------------------------
// PASO 1. FILTRAR: cada regla con límite descarta a los modelos que no lo cumplen.
// ---------------------------------------------------------------------------
function filtrar(modelos, reglas) {
  const candidatos = [];
  const descartados = [];

  for (const modelo of modelos) {
    const motivos = [];
    for (const regla of reglas) {
      const valor = modelo[regla.indicador];
      const { sentido, unidad } = INDICADORES[regla.indicador];

      if (sinDato(valor)) {
        motivos.push(`${regla.nombre}: no hay datos para calcularlo`);
        continue;
      }
      if (regla.limite === null) continue; // esta regla solo da puntos, no descarta

      const incumple = sentido === 'mayor' ? valor < regla.limite : valor > regla.limite;
      if (incumple) {
        const texto = sentido === 'mayor' ? 'por debajo del mínimo' : 'por encima del máximo';
        motivos.push(`${regla.nombre}: ${valor} ${unidad}, ${texto} de ${regla.limite}`);
      }
    }
    if (motivos.length > 0) descartados.push({ ...modelo, motivos });
    else candidatos.push(modelo);
  }
  return { candidatos, descartados };
}

// ---------------------------------------------------------------------------
// PASO 2. PUNTUAR: normalización min-max + suma ponderada (método SAW,
// "Simple Additive Weighting"). Cada regla da una NOTA de 0 a 1 según dónde
// queda el modelo entre el peor y el mejor de los candidatos; la nota se
// multiplica por el peso de la regla y se suman todas.
// ---------------------------------------------------------------------------
function puntuar(candidatos, reglas) {
  const conPeso = reglas.filter((regla) => regla.peso > 0);
  const pesoTotal = conPeso.reduce((suma, regla) => suma + regla.peso, 0);
  if (candidatos.length === 0 || pesoTotal === 0) return [];

  // El valor mínimo y máximo de cada indicador entre los candidatos
  const extremos = {};
  for (const regla of conPeso) {
    const valores = candidatos.map((c) => Number(c[regla.indicador]));
    extremos[regla.indicador] = { min: Math.min(...valores), max: Math.max(...valores) };
  }

  const evaluados = candidatos.map((candidato) => {
    let puntaje = 0;
    const desglose = conPeso.map((regla) => {
      const valor = Number(candidato[regla.indicador]);
      const { min, max } = extremos[regla.indicador];
      const { sentido, unidad } = INDICADORES[regla.indicador];

      let nota = 1; // si todos tienen el mismo valor, la regla no separa a nadie
      if (max !== min) {
        nota = (valor - min) / (max - min);       // 0 = el más bajo, 1 = el más alto
        if (sentido === 'menor') nota = 1 - nota; // si "menos es mejor", se invierte
      }
      const aporte = nota * (regla.peso / pesoTotal) * 100;
      puntaje += aporte;
      return {
        regla: regla.nombre, indicador: regla.indicador, unidad, valor,
        nota: redondear(nota * 100), peso: regla.peso, aporte: redondear(aporte),
      };
    });
    return { ...candidato, puntaje: redondear(puntaje), desglose };
  });

  // Mayor puntaje primero; si empatan, gana el de mayor utilidad
  evaluados.sort((a, b) => b.puntaje - a.puntaje || b.utilidad_36 - a.utilidad_36);
  return evaluados.map((evaluado, indice) => ({ ...evaluado, puesto: indice + 1 }));
}

// ---------------------------------------------------------------------------
// PASO 3. COMPARAR dos modelos: en qué reglas gana `a` a `b` y cuánto rinde más.
// ---------------------------------------------------------------------------
function comparar(a, b) {
  const ganaEn = [];
  const pierdeEn = [];
  (a.desglose || []).forEach((regla, i) => {
    const otra = b.desglose ? b.desglose[i] : null;
    if (!otra) return;
    if (regla.nota > otra.nota) ganaEn.push(regla.regla);
    else if (regla.nota < otra.nota) pierdeEn.push(regla.regla);
  });
  return {
    modelo_id: b.modelo_id,
    modelo: b.modelo,
    marca: b.marca,
    puesto: b.puesto || null,
    puntaje: b.puntaje ?? null,
    puntaje_mas_pct: porcentajeSobre(a.puntaje, b.puntaje),
    utilidad_extra: sinDato(b.utilidad_36) ? null : redondear(a.utilidad_36 - b.utilidad_36, 2),
    utilidad_mas_pct: porcentajeSobre(a.utilidad_36, b.utilidad_36),
    gana_en: ganaEn,
    pierde_en: pierdeEn,
  };
}

// ---------------------------------------------------------------------------
// PASO 4. ROBUSTEZ: se vuelve a puntuar quitando UNA regla cada vez.
// Si el mismo modelo gana en al menos el 80 % de esos escenarios,
// la recomendación no depende de una sola regla: es robusta.
// ---------------------------------------------------------------------------
function robustez(candidatos, reglas, ganador) {
  const conPeso = reglas.filter((regla) => regla.peso > 0);
  if (conPeso.length < 2) return { escenarios: [], se_mantiene: 0, total: 0, robusta: null };

  const escenarios = conPeso.map((quitada) => {
    const ranking = puntuar(candidatos, reglas.filter((regla) => regla !== quitada));
    const primero = ranking[0];
    return {
      sin_regla: quitada.nombre,
      ganador: primero.modelo,
      modelo_id: primero.modelo_id,
      mismo: primero.modelo_id === ganador.modelo_id,
    };
  });
  const seMantiene = escenarios.filter((e) => e.mismo).length;
  return {
    escenarios,
    se_mantiene: seMantiene,
    total: escenarios.length,
    robusta: seMantiene / escenarios.length >= 0.8,
  };
}

// ---------------------------------------------------------------------------
// PASO 5. REEMPLAZOS: modelos con equipos vencidos o por vencer (90 días)
// que no son el mejor. Cuánta utilidad extra daría cambiarlos por el ganador.
// ---------------------------------------------------------------------------
function reemplazos(todos, ganador) {
  return todos
    .filter((m) => m.modelo_id !== ganador.modelo_id && m.vencidos + m.por_vencer > 0)
    .map((m) => {
      const cantidad = m.vencidos + m.por_vencer;
      const porEquipo = sinDato(m.utilidad_36) ? null : redondear(ganador.utilidad_36 - m.utilidad_36, 2);

      // Decisión según las reglas: ¿se reemplaza por el ganador o se renueva el mismo modelo?
      let decision;
      if (porEquipo === null) decision = 'Reemplazar: este modelo no tiene datos para calcular su utilidad';
      else if (porEquipo > 0) decision = 'Reemplazar: el ganador deja más utilidad';
      else if (m.motivos) decision = 'Reemplazar por riesgo: gana menos, pero este modelo no cumple las reglas';
      else decision = 'Renovar el mismo modelo: hoy deja más utilidad que el ganador';

      return {
        modelo_id: m.modelo_id,
        modelo: m.modelo,
        marca: m.marca,
        vencidos: m.vencidos,
        por_vencer: m.por_vencer,
        cantidad,
        situacion: m.motivos ? `Descartado (${m.motivos.join('; ')})` : `Puesto ${m.puesto} con ${m.puntaje} puntos`,
        decision,
        utilidad_extra_por_equipo: porEquipo,
        utilidad_extra_total: porEquipo === null ? null : redondear(porEquipo * cantidad, 2),
      };
    })
    .sort((a, b) => (b.utilidad_extra_total ?? -Infinity) - (a.utilidad_extra_total ?? -Infinity));
}

// ---------------------------------------------------------------------------
// PASO 6. RECOMENDAR: junta los 5 pasos. `modeloBaseId` (opcional) es el modelo
// que el usuario tiene hoy y quiere comparar con la mejor alternativa.
// ---------------------------------------------------------------------------
function recomendar(modelos, reglas, modeloBaseId) {
  const { candidatos, descartados } = filtrar(modelos, reglas);
  const ranking = puntuar(candidatos, reglas);
  const ganador = ranking[0] || null;

  if (!ganador) {
    return { ranking, descartados, ganador: null, resumen: null, comparaciones: [], robustez: null, reemplazos: [], alternativa: null };
  }

  const otros = ranking.slice(1);
  const promedioUtilidad = ranking.reduce((suma, m) => suma + Number(m.utilidad_36), 0) / ranking.length;
  const todos = [...ranking, ...descartados];

  let alternativa = null;
  const base = todos.find((m) => m.modelo_id === Number(modeloBaseId));
  if (base && base.modelo_id === ganador.modelo_id) {
    alternativa = { es_el_mejor: true, modelo: base.modelo, segundo: otros[0] ? comparar(ganador, otros[0]) : null };
  } else if (base) {
    alternativa = { es_el_mejor: false, motivos: base.motivos || [], ...comparar(ganador, base) };
  }

  return {
    ranking,
    descartados,
    ganador,
    resumen: {
      candidatos: ranking.length,
      descartados: descartados.length,
      supera_a: otros.length,
      utilidad_sobre_promedio_pct: porcentajeSobre(ganador.utilidad_36, promedioUtilidad),
    },
    comparaciones: otros.map((m) => comparar(ganador, m)),
    robustez: robustez(candidatos, reglas, ganador),
    reemplazos: reemplazos(todos, ganador),
    alternativa,
  };
}

module.exports = { recomendar, filtrar, puntuar, comparar, robustez, reemplazos, porcentajeSobre };