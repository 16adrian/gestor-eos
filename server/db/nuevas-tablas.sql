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

-- ---------- Reglas del recomendador (tabla nueva del CORE) ----------
CREATE TABLE IF NOT EXISTS reglas (
  id        SERIAL PRIMARY KEY,
  nombre    VARCHAR(80) NOT NULL,
  indicador VARCHAR(40) NOT NULL UNIQUE
            CHECK (indicador IN ('rendimiento_pct', 'utilidad_36', 'tarifa_media', 'meses_recuperacion',
                                 'robos_por_100', 'garantias_por_100', 'perdida_garantia_por_equipo',
                                 'mantenimiento_por_equipo', 'reclamos_por_100', 'pct_vencido', 'equipos')),
  peso      INT NOT NULL DEFAULT 0 CHECK (peso BETWEEN 0 AND 100),
  limite    NUMERIC(12,2) CHECK (limite >= 0),
  activa    BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT ck_reglas_hace_algo CHECK (peso > 0 OR limite IS NOT NULL)
);

-- Reglas iniciales. ON CONFLICT: si ya existen (migración corrida antes), no se duplican.
INSERT INTO reglas (nombre, indicador, peso, limite) VALUES
  ('Rendimiento de la inversión',        'rendimiento_pct',             25, NULL),
  ('Utilidad por contrato de 36 meses',  'utilidad_36',                 20, NULL),
  ('Riesgo de robo',                     'robos_por_100',               20, 12),
  ('Recuperación rápida de la compra',   'meses_recuperacion',          10, 30),
  ('Pérdida por garantías no cubiertas', 'perdida_garantia_por_equipo', 10, NULL),
  ('Costo de mantenimiento',             'mantenimiento_por_equipo',     5, NULL),
  ('Muestra mínima de equipos',          'equipos',                      0, 5)
ON CONFLICT (indicador) DO NOTHING;
