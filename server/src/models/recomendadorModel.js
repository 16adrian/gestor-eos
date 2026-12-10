// MODELO del recomendador: lee de la base de datos lo que el motor necesita.
//   1) las reglas activas (tabla nueva `reglas`)
//   2) los indicadores de cada modelo de equipo de un tipo (Laptop, Desktop...)
const { consultar } = require('../config/db');

// Reglas que están encendidas, de la más importante a la menos importante
async function reglasActivas() {
  return consultar('SELECT id, nombre, indicador, peso, limite FROM reglas WHERE activa ORDER BY peso DESC, id');
}

// Si el usuario no elige tipo, se usa el que tiene más equipos activos (Laptop)
async function tipoPorDefecto() {
  const [fila] = await consultar(`
    SELECT m.tipo_id
    FROM equipos e JOIN modelos m ON m.id = e.modelo_id
    WHERE e.estado = 'activo'
    GROUP BY m.tipo_id
    ORDER BY COUNT(*) DESC
    LIMIT 1`);
  return fila ? fila.tipo_id : null;
}

async function buscarTipo(id) {
  const [tipo] = await consultar('SELECT id, nombre FROM tipos_equipo WHERE id = $1', [id]);
  return tipo || null;
}

// Una fila por modelo con TODOS los indicadores que una regla puede usar.
// Se divide para el total de equipos comprados (no solo los activos) para que
// un modelo con muchos robos no "desaparezca" del cálculo al quedarse sin activos.
async function indicadoresPorModelo(tipoId, corte) {
  return consultar(`
    WITH e AS (
      SELECT f.*
      FROM fn_equipos($1) f
      JOIN modelos mo ON mo.id = f.modelo_id
      WHERE mo.tipo_id = $2
    ),
    base AS (
      SELECT modelo_id, modelo, marca,
        MAX(costo_compra)                                                       AS costo_compra,
        COUNT(*)::int                                                           AS equipos,
        COUNT(*) FILTER (WHERE estado = 'activo')::int                          AS activos,
        ROUND(COALESCE(AVG(tarifa) FILTER (WHERE estado = 'activo'), AVG(tarifa)), 2) AS tarifa_media,
        COUNT(*) FILTER (WHERE situacion = 'vencido')::int                      AS vencidos,
        COUNT(*) FILTER (WHERE situacion = 'por_vencer')::int                   AS por_vencer
      FROM e
      GROUP BY modelo_id, modelo, marca
    ),
    inc AS (
      SELECT q.modelo_id,
        COUNT(*) FILTER (WHERE i.tipo = 'robo')::int                            AS robos,
        COUNT(*) FILTER (WHERE i.tipo = 'garantia')::int                        AS garantias,
        COALESCE(SUM(i.perdida_neta) FILTER (WHERE i.tipo = 'garantia'), 0)     AS perdida_garantias,
        COALESCE(SUM(i.perdida_neta) FILTER (WHERE i.tipo = 'robo'), 0)         AS perdida_robos
      FROM incidentes i JOIN equipos q ON q.id = i.equipo_id
      GROUP BY q.modelo_id
    ),
    mant AS (
      SELECT q.modelo_id, SUM(mt.costo) AS costo
      FROM mantenimientos mt JOIN equipos q ON q.id = mt.equipo_id
      GROUP BY q.modelo_id
    ),
    rec AS (
      SELECT q.modelo_id, COUNT(*)::int AS reclamos
      FROM reclamos r JOIN equipos q ON q.id = r.equipo_id
      GROUP BY q.modelo_id
    ),
    juntos AS (
      SELECT b.*,
        COALESCE(inc.robos, 0)             AS robos,
        COALESCE(inc.garantias, 0)         AS garantias,
        COALESCE(inc.perdida_garantias, 0) AS perdida_garantias,
        COALESCE(inc.perdida_robos, 0)     AS perdida_robos,
        COALESCE(mant.costo, 0)            AS costo_mantenimiento,
        COALESCE(rec.reclamos, 0)          AS reclamos
      FROM base b
      LEFT JOIN inc  ON inc.modelo_id  = b.modelo_id
      LEFT JOIN mant ON mant.modelo_id = b.modelo_id
      LEFT JOIN rec  ON rec.modelo_id  = b.modelo_id
    ),
    riesgo AS (
      -- Lo que en promedio le cuesta a EOS cada equipo por robos, garantías y mantenimiento
      SELECT j.*,
        ROUND((perdida_garantias + perdida_robos + costo_mantenimiento) / equipos, 2) AS costo_riesgo_por_equipo
      FROM juntos j
    )
    SELECT r.*,
      ROUND(robos * 100.0 / equipos, 1)                                          AS robos_por_100,
      ROUND(garantias * 100.0 / equipos, 1)                                      AS garantias_por_100,
      ROUND(reclamos * 100.0 / equipos, 1)                                       AS reclamos_por_100,
      ROUND(perdida_garantias / equipos, 2)                                      AS perdida_garantia_por_equipo,
      ROUND(costo_mantenimiento / equipos, 2)                                    AS mantenimiento_por_equipo,
      ROUND(vencidos * 100.0 / NULLIF(activos, 0), 1)                            AS pct_vencido,
      ROUND(costo_compra / NULLIF(tarifa_media, 0), 1)                           AS meses_recuperacion,
      -- Un contrato completo: 36 meses de renta - lo que costó comprarlo - su riesgo
      ROUND(tarifa_media * 36 - costo_compra - costo_riesgo_por_equipo, 2)       AS utilidad_36,
      ROUND((tarifa_media * 36 - costo_compra - costo_riesgo_por_equipo) * 100 / costo_compra, 1) AS rendimiento_pct
    FROM riesgo r
    ORDER BY r.modelo`, [corte, tipoId]);
}

module.exports = { reglasActivas, tipoPorDefecto, buscarTipo, indicadoresPorModelo };