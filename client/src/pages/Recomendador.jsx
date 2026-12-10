// CORE: RECOMENDADOR POR REGLAS.
// Compara los modelos de un tipo de equipo con las reglas de la tabla `reglas`:
// descarta los que no cumplen, les pone un puntaje de 0 a 100, sugiere el mejor,
// dice cuánto % rinde más que los demás y con qué reemplazar los equipos que vencen.
import { Fragment, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Encabezado, { useCorte } from '../components/Encabezado';
import Tarjeta from '../components/Tarjeta';
import useDatos from '../utils/useDatos';
import { dinero, decimal, numero, porcentaje } from '../utils/formato';

// Muestra un valor con su unidad: (1259, '$') -> $1.259 · (148, '%') -> 148 % · (7, 'robos') -> 7 robos
function conUnidad(valor, unidad) {
  if (unidad === '$') return dinero(valor);
  if (unidad === '%') return porcentaje(valor);
  return `${decimal(valor)} ${unidad}`;
}

// Porcentaje con signo: 12.3 -> "+12,3 %"
function conSigno(valor) {
  if (valor === null || valor === undefined) return '—';
  return `${valor > 0 ? '+' : ''}${porcentaje(valor)}`;
}

// Suma días a una fecha AAAA-MM-DD (para el enlace "vencidos o por vencer en 90 días")
function sumarDias(fecha, dias) {
  const d = new Date(`${fecha}T00:00:00`);
  d.setDate(d.getDate() + dias);
  return d.toLocaleDateString('en-CA');
}

export default function Recomendador() {
  const [params, setParams] = useSearchParams();
  const [corte] = useCorte();
  const [abierto, setAbierto] = useState(null); // modelo cuyo "Por qué" está abierto

  // Lo que el usuario eligió vive en la URL: /core/recomendador?tipo_id=1&modelo_id=4
  const tipoId = params.get('tipo_id') || '';
  const modeloId = params.get('modelo_id') || '';

  const { datos: r, cargando, error } = useDatos(
    `/core/recomendacion?tipo_id=${tipoId}&modelo_id=${modeloId}&corte=${corte}`,
  );
  // Si no se eligió tipo, el servidor usa el que tiene más equipos: se muestra ese
  const tipoActual = tipoId || (r ? String(r.tipo.id) : '');
  const { datos: tipos } = useDatos('/tipos-equipo/opciones');
  // Cascada: los modelos del dropdown dependen del tipo elegido
  const { datos: modelos } = useDatos(tipoActual ? `/modelos/opciones?tipo_id=${tipoActual}` : null);

  function elegir(clave, valor) {
    if (valor) params.set(clave, valor);
    else params.delete(clave);
    if (clave === 'tipo_id') params.delete('modelo_id'); // al cambiar de tipo se borra el modelo
    setParams(params);
    setAbierto(null);
  }

  const g = r?.ganador;
  // Comparación del ganador contra cada modelo, para buscarla rápido por id
  const comparacion = Object.fromEntries((r?.comparaciones || []).map((c) => [c.modelo_id, c]));
  const extraConveniente = (r?.reemplazos || [])
    .filter((x) => x.utilidad_extra_total > 0)
    .reduce((suma, x) => suma + x.utilidad_extra_total, 0);

  return (
    <section>
      <Encabezado titulo="Recomendador por reglas"
        descripcion="Recorre cada modelo, aplica las reglas de la tabla «reglas», descarta los que no cumplen, les pone un puntaje de 0 a 100 y sugiere el mejor." />

      <div className="panel">
        <div className="barra">
          <label className="filtro">
            Tipo de equipo
            <select className="formulario__control" value={tipoActual} onChange={(e) => elegir('tipo_id', e.target.value)}>
              {(tipos || []).map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
            </select>
          </label>
          <label className="filtro">
            Mi modelo actual (opcional)
            <select className="formulario__control" value={modeloId} onChange={(e) => elegir('modelo_id', e.target.value)}>
              <option value="">-- Ninguno --</option>
              {(modelos || []).map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
            </select>
          </label>
          <Link to="/admin/reglas" className="boton boton--secundario">Editar reglas</Link>
        </div>
        {r && (
          <p className="encabezado__texto">
            <strong>Reglas activas: </strong>
            {r.reglas.map((regla) => `${regla.nombre} (${regla.peso} %${regla.limite !== null ? `, límite ${regla.limite}` : ''})`).join(' · ')}
          </p>
        )}
      </div>

      {error && <p className="alerta alerta--peligro">{error}</p>}
      {cargando && !r && <p>Calculando...</p>}
      {r && !g && (
        <p className="alerta alerta--peligro">Ningún modelo cumple las reglas, o no hay reglas con peso. Revisa las reglas.</p>
      )}

      {g && (
        <>
          {/* 1. VEREDICTO: la mejor alternativa */}
          <div className="veredicto">
            <span className="veredicto__etiqueta">Mejor alternativa para {r.tipo.nombre}</span>
            <strong className="veredicto__modelo">{g.modelo} · {g.marca}</strong>
            <span>
              Puntaje <strong>{decimal(g.puntaje)} / 100</strong>. Supera a {r.resumen.supera_a} modelos que cumplen las reglas
              ({r.resumen.descartados} descartados). Su utilidad por equipo está {conSigno(r.resumen.utilidad_sobre_promedio_pct)} sobre el promedio.
            </span>
            {r.robustez.total > 0 && (
              <span>
                Robustez: sigue ganando en {r.robustez.se_mantiene} de {r.robustez.total} escenarios al quitar una regla a la vez:{' '}
                <strong>{r.robustez.robusta ? 'recomendación robusta' : 'recomendación sensible, depende de los pesos'}</strong>.
              </span>
            )}
          </div>

          <div className="grilla">
            <Tarjeta titulo="Utilidad por equipo en 36 meses" valor={dinero(g.utilidad_36)} detalle="renta - compra - riesgo" />
            <Tarjeta titulo="Rendimiento de la inversión" valor={porcentaje(g.rendimiento_pct)} detalle="utilidad ÷ costo de compra" />
            <Tarjeta titulo="Recupera la compra en" valor={`${decimal(g.meses_recuperacion)} meses`} detalle="costo ÷ tarifa media" />
            <Tarjeta titulo="Robos por cada 100 equipos" valor={decimal(g.robos_por_100)} detalle={`${numero(g.equipos)} equipos comprados`} />
          </div>

          {/* 2. ALTERNATIVA: el modelo del usuario frente al ganador */}
          {r.alternativa && <Alternativa alt={r.alternativa} ganador={g} />}

          {/* 3. RANKING de los que cumplen las reglas */}
          <h2 className="encabezado__subtitulo">Ranking: {r.ranking.length} modelos que cumplen las reglas</h2>
          <div className="tabla-contenedor">
            <table className="tabla">
              <thead>
                <tr>
                  <th>#</th><th>Modelo</th><th>Puntaje</th><th>Utilidad por equipo (36 m)</th><th>Rendimiento</th>
                  <th>Recupera en</th><th>Robos x 100</th><th>El 1.º rinde más</th><th />
                </tr>
              </thead>
              <tbody>
                {r.ranking.map((m) => (
                  <Fragment key={m.modelo_id}>
                    <tr className={m.puesto === 1 ? 'tabla__celda--mejor' : ''}>
                      <td>{m.puesto}</td>
                      <td>
                        <Link to={`/admin/equipos?modelo_id=${m.modelo_id}&nota=Equipos ${m.modelo}`}>{m.modelo}</Link>
                        <small className="tabla__nota">{m.marca} · {numero(m.equipos)} equipos</small>
                      </td>
                      <td><Puntaje valor={m.puntaje} /></td>
                      <td className="tabla__numero">{dinero(m.utilidad_36)}</td>
                      <td className="tabla__numero">{porcentaje(m.rendimiento_pct)}</td>
                      <td className="tabla__numero">{decimal(m.meses_recuperacion)} meses</td>
                      <td className="tabla__numero">{decimal(m.robos_por_100)}</td>
                      <td className="tabla__numero">{m.puesto === 1 ? 'Ganador' : conSigno(comparacion[m.modelo_id]?.puntaje_mas_pct)}</td>
                      <td>
                        <button type="button" className="boton boton--chico boton--secundario"
                          onClick={() => setAbierto(abierto === m.modelo_id ? null : m.modelo_id)}>
                          {abierto === m.modelo_id ? 'Cerrar' : 'Por qué'}
                        </button>
                      </td>
                    </tr>
                    {abierto === m.modelo_id && (
                      <tr>
                        <td colSpan={9}><Desglose modelo={m} comparacion={comparacion[m.modelo_id]} ganador={g} /></td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>

          {/* 4. REEMPLAZOS sugeridos para los equipos que vencen */}
          <h2 className="encabezado__subtitulo">Equipos que vencen: ¿qué hacer con ellos?</h2>
          <p className="encabezado__texto">
            Vencidos o por vencer en 90 días. Reemplazar los que conviene por {g.modelo} deja {dinero(extraConveniente)} más en sus próximos 36 meses.
          </p>
          <div className="tabla-contenedor">
            <table className="tabla">
              <thead>
                <tr><th>Modelo actual</th><th>A renovar</th><th>Situación según las reglas</th><th>Decisión</th><th>Utilidad extra por equipo</th><th>Utilidad extra total</th></tr>
              </thead>
              <tbody>
                {r.reemplazos.map((x) => (
                  <tr key={x.modelo_id}>
                    <td>{x.modelo}<small className="tabla__nota">{x.marca}</small></td>
                    <td className="tabla__numero">
                      <Link to={`/admin/equipos?modelo_id=${x.modelo_id}&vence_hasta=${sumarDias(corte, 90)}&nota=Equipos ${x.modelo} vencidos o por vencer`}>
                        {x.cantidad}
                      </Link>
                      <small className="tabla__nota">{x.vencidos} vencidos · {x.por_vencer} por vencer</small>
                    </td>
                    <td>{x.situacion}</td>
                    <td>{x.decision}</td>
                    <td className={`tabla__numero ${x.utilidad_extra_por_equipo > 0 ? 'tabla__celda--mejor' : ''}`}>{dinero(x.utilidad_extra_por_equipo)}</td>
                    <td className="tabla__numero">{dinero(x.utilidad_extra_total)}</td>
                  </tr>
                ))}
                {r.reemplazos.length === 0 && <tr><td colSpan={6} className="tabla__vacia">No hay equipos por renovar</td></tr>}
              </tbody>
            </table>
          </div>

          {/* 5. DESCARTADOS por las reglas con límite */}
          <h2 className="encabezado__subtitulo">Descartados por las reglas: {r.descartados.length}</h2>
          <div className="tabla-contenedor">
            <table className="tabla">
              <thead><tr><th>Modelo</th><th>Equipos</th><th>Por qué no cumple</th></tr></thead>
              <tbody>
                {r.descartados.map((d) => (
                  <tr key={d.modelo_id}>
                    <td>{d.modelo}<small className="tabla__nota">{d.marca}</small></td>
                    <td className="tabla__numero">{numero(d.equipos)}</td>
                    <td>{d.motivos.join(' · ')}</td>
                  </tr>
                ))}
                {r.descartados.length === 0 && <tr><td colSpan={3} className="tabla__vacia">Todos cumplen las reglas</td></tr>}
              </tbody>
            </table>
          </div>

          {/* 6. ROBUSTEZ: ¿quién gana si se quita una regla? */}
          {r.robustez.total > 0 && (
            <>
              <h2 className="encabezado__subtitulo">Prueba de robustez</h2>
              <div className="tabla-contenedor">
                <table className="tabla">
                  <thead><tr><th>Si se quita la regla…</th><th>…gana</th><th>¿El mismo ganador?</th></tr></thead>
                  <tbody>
                    {r.robustez.escenarios.map((e) => (
                      <tr key={e.sin_regla}>
                        <td>{e.sin_regla}</td>
                        <td>{e.ganador}</td>
                        <td><span className={`etiqueta etiqueta--${e.mismo ? 'bajo' : 'alto'}`}>{e.mismo ? 'Sí' : 'No'}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}

// Barra horizontal del puntaje (0 a 100)
function Puntaje({ valor }) {
  return (
    <div className="puntaje">
      <div className="puntaje__barra">
        <div className="puntaje__relleno" style={{ width: `${valor}%` }} />
      </div>
      <strong>{decimal(valor)}</strong>
    </div>
  );
}

// "Por qué": cuántos puntos dio cada regla a este modelo
function Desglose({ modelo, comparacion, ganador }) {
  return (
    <div>
      <table className="tabla">
        <thead><tr><th>Regla</th><th>Valor del modelo</th><th>Nota (0 a 100)</th><th>Peso</th><th>Puntos que aporta</th></tr></thead>
        <tbody>
          {modelo.desglose.map((d) => (
            <tr key={d.indicador}>
              <td>{d.regla}</td>
              <td className="tabla__numero">{conUnidad(d.valor, d.unidad)}</td>
              <td className="tabla__numero">{decimal(d.nota)}</td>
              <td className="tabla__numero">{d.peso} %</td>
              <td className="tabla__numero">{decimal(d.aporte)}</td>
            </tr>
          ))}
          <tr className="tabla__total">
            <td colSpan={4}>Puntaje total</td>
            <td className="tabla__numero">{decimal(modelo.puntaje)}</td>
          </tr>
        </tbody>
      </table>
      {comparacion && (
        <p className="encabezado__texto">
          {ganador.modelo} le gana en: {comparacion.gana_en.join(', ') || 'nada'}. Este modelo es mejor en: {comparacion.pierde_en.join(', ') || 'nada'}.
        </p>
      )}
    </div>
  );
}

// El modelo que el usuario tiene hoy frente a la mejor alternativa
function Alternativa({ alt, ganador }) {
  if (alt.es_el_mejor) {
    return (
      <div className="panel">
        <h2 className="panel__titulo">Tu modelo actual frente a la mejor alternativa</h2>
        <p>Tu modelo <strong>{alt.modelo}</strong> ya es la mejor alternativa.</p>
        {alt.segundo && (
          <p>Supera al segundo, {alt.segundo.modelo}, por {conSigno(alt.segundo.puntaje_mas_pct)} en puntaje
            y {conSigno(alt.segundo.utilidad_mas_pct)} en utilidad por equipo.</p>
        )}
      </div>
    );
  }
  return (
    <div className="panel">
      <h2 className="panel__titulo">Tu modelo actual frente a la mejor alternativa</h2>
      <p>
        <strong>{ganador.modelo}</strong> es mejor alternativa que <strong>{alt.modelo}</strong>
        {alt.puesto ? ` (puesto ${alt.puesto})` : ' (descartado)'}: rinde <strong>{conSigno(alt.puntaje_mas_pct)}</strong> en puntaje
        y <strong>{conSigno(alt.utilidad_mas_pct)}</strong> en utilidad, {dinero(alt.utilidad_extra)} más por equipo en 36 meses.
      </p>
      {alt.motivos.length > 0 && <p className="alerta alerta--peligro">Tu modelo no cumple las reglas: {alt.motivos.join(' · ')}</p>}
      {alt.gana_en.length > 0 && <p>{ganador.modelo} es mejor en: {alt.gana_en.join(', ')}.</p>}
      {alt.pierde_en.length > 0 && <p>Tu modelo es mejor en: {alt.pierde_en.join(', ')}.</p>}
    </div>
  );
}