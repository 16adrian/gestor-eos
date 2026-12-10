// Agrega las tablas nuevas a la base SIN borrar los datos existentes.
// Uso:  npm run migrar
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { pool, consultar } = require('../src/config/db');

async function main() {
  await consultar(fs.readFileSync(path.join(__dirname, 'nuevas-tablas.sql'), 'utf8'));
  console.log('Listo: tablas mantenimientos, reclamos y reglas creadas.');
  await pool.end();
}

main().catch(async (err) => {
  console.error('Error en la migración:', err.message);
  await pool.end();
  process.exit(1);
});
