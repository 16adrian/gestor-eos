// CONTROLADOR del recomendador: recibe la petición, pide los datos al MODELO,
// se los pasa al SERVICIO (el motor de reglas) y responde JSON.
const recomendadorModel = require('../models/recomendadorModel');
const { recomendar } = require('../services/recomendador');
const { opciones, describir } = require('../services/indicadores');
const ErrorApp = require('../utils/ErrorApp');

// Fecha de corte: ?corte=2026-12-10 o, si no viene, la fecha de hoy
function leerCorte(req) {
  const corte = req.query.corte || new Date().toLocaleDateString('en-CA');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(corte)) throw new ErrorApp(400, 'La fecha de corte debe ser AAAA-MM-DD');
  return corte;
}

module.exports = {
  // GET /api/core/recomendacion?tipo_id=1&modelo_id=5&corte=2026-12-10
  recomendacion: async (req, res) => {
    const corte = leerCorte(req);
    const tipoId = Number(req.query.tipo_id) || (await recomendadorModel.tipoPorDefecto());
    const tipo = await recomendadorModel.buscarTipo(tipoId);
    if (!tipo) throw new ErrorApp(404, 'Tipo de equipo no encontrado');

    const reglas = await recomendadorModel.reglasActivas();
    const modelos = await recomendadorModel.indicadoresPorModelo(tipo.id, corte);
    const resultado = recomendar(modelos, reglas, req.query.modelo_id);

    res.json({ corte, tipo, reglas, ...resultado });
  },

  // GET /api/indicadores/opciones -> dropdown "Indicador" del formulario de reglas
  indicadoresOpciones: (req, res) => res.json(opciones()),

  // GET /api/indicadores/consulta?indicador=robos_por_100 -> texto de ayuda
  indicadorConsulta: (req, res) => {
    const mensaje = describir(req.query.indicador);
    res.json(mensaje ? { mensaje } : {});
  },
};