-- =====================================================================
--  Agrega las tablas nuevas (mantenimientos y reclamos) SIN borrar los datos.
--  Lo ejecuta `npm run migrar`. Se puede correr varias veces sin problema.
--  (schema.sql ya las incluye, para cuando se corre `npm run seed` desde cero.)
-- =====================================================================

CREATE TABLE IF NOT EXISTS mantenimientos (
  id          SERIAL PRIMARY KEY,
  equipo_id   INT NOT NULL REFERENCES equipos(id),
  fecha       DATE NOT NULL,
  tipo        VARCHAR(12) NOT NULL CHECK (tipo IN ('preventivo', 'correctivo')),
  tecnico     VARCHAR(80) NOT NULL,
  costo       NUMERIC(10,2) NOT NULL CHECK (costo >= 0),
  observacion VARCHAR(250)
);

-- ---------- Reclamos de los clientes (tabla nueva) ----------
CREATE TABLE IF NOT EXISTS reclamos (
  id          SERIAL PRIMARY KEY,
  equipo_id   INT NOT NULL REFERENCES equipos(id),
  fecha       DATE NOT NULL,
  motivo      VARCHAR(12) NOT NULL CHECK (motivo IN ('lentitud', 'falla', 'pantalla', 'bateria', 'otro')),
  descripcion VARCHAR(250),
  resuelto    BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE OR REPLACE VIEW v_mantenimientos AS
SELECT mt.*, v.serie, v.modelo_id, v.modelo, v.marca_id, v.marca, v.empresa
FROM mantenimientos mt
JOIN v_equipos v ON v.id = mt.equipo_id;

CREATE OR REPLACE VIEW v_reclamos AS
SELECT r.*, v.serie, v.modelo_id, v.modelo, v.marca_id, v.marca, v.empresa
FROM reclamos r
JOIN v_equipos v ON v.id = r.equipo_id;

-- El core resta el costo de mantenimiento de la ganancia de cada equipo
CREATE OR REPLACE FUNCTION fn_equipos(corte date)
RETURNS TABLE (
  id int, serie varchar, estado varchar, marca_id int, marca varchar, modelo_id int, modelo varchar,
  tipo varchar, empresa_id int, empresa varchar, tarifa numeric, fecha_entrega date,
  fecha_vencimiento date, costo_compra numeric, meses_rentados int, ingreso_renta numeric,
  precio_venta numeric, perdidas numeric, ganancia numeric, situacion text
) LANGUAGE sql STABLE AS $$
  WITH base AS (
    SELECT v.*,
           COALESCE(vt.precio, 0) AS precio_venta,
           COALESCE(i.perdidas, 0) + COALESCE(mt.costo, 0) AS perdidas,
           LEAST(corte, COALESCE(vt.fecha, i.fecha_robo, corte)) AS fin,
           vt.id AS venta_id
    FROM v_equipos v
    LEFT JOIN ventas vt ON vt.equipo_id = v.id
    LEFT JOIN (SELECT equipo_id, SUM(perdida_neta) AS perdidas,
                      MIN(fecha) FILTER (WHERE tipo = 'robo') AS fecha_robo
               FROM incidentes GROUP BY equipo_id) i ON i.equipo_id = v.id
    LEFT JOIN (SELECT equipo_id, SUM(costo) AS costo
               FROM mantenimientos GROUP BY equipo_id) mt ON mt.equipo_id = v.id
  ), meses AS (
    SELECT b.*,
           CASE WHEN b.fecha_entrega IS NULL OR b.fin < b.fecha_entrega THEN 0
                ELSE (EXTRACT(YEAR FROM age(b.fin, b.fecha_entrega)) * 12
                      + EXTRACT(MONTH FROM age(b.fin, b.fecha_entrega)))::int END AS meses_rentados
    FROM base b
  )
  SELECT m.id, m.serie, m.estado, m.marca_id, m.marca, m.modelo_id, m.modelo, m.tipo, m.empresa_id,
         m.empresa, m.tarifa_mensual, m.fecha_entrega, m.fecha_vencimiento, m.costo_compra,
         m.meses_rentados,
         ROUND(COALESCE(m.tarifa_mensual, 0) * m.meses_rentados, 2),
         m.precio_venta, m.perdidas,
         ROUND(COALESCE(m.tarifa_mensual, 0) * m.meses_rentados + m.precio_venta - m.costo_compra - m.perdidas, 2),
         CASE WHEN m.estado <> 'activo' OR m.fecha_vencimiento IS NULL THEN NULL
              WHEN m.fecha_vencimiento <= corte THEN 'vencido'
              WHEN m.fecha_vencimiento <= corte + 90 THEN 'por_vencer'
              ELSE 'vigente' END
  FROM meses m;
$$;
