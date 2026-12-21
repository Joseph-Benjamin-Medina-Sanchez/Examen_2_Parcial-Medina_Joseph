require('dotenv').config();
const app = require('./app');
const pool = require('./config/db');

const PORT = Number(process.env.PORT) || 3000;

async function start() {
  try {
    await pool.query('SELECT 1');
    console.log('Conexión a MySQL verificada correctamente.');
  } catch (err) {
    console.warn('Advertencia: no se pudo verificar MySQL al iniciar:', err.message);
  }

  app.listen(PORT, () => {
    console.log(`API de Registro de Vuelos escuchando en el puerto ${PORT}`);
  });
}

start();
