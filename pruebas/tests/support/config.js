const path = require('path');

const PUERTO = Number(process.env.PUERTO || 5500);

module.exports = {
  // Carpeta donde está la app (index.html, login.html)
  APP_DIR: process.env.APP_DIR || path.join(__dirname, '..', '..', '..', 'app'),
  PUERTO,
  BASE_URL: process.env.BASE_URL || `http://localhost:${PUERTO}`,
  HEADLESS: process.env.HEADLESS === '1',
  DEMO_DELAY: Number(process.env.DEMO_DELAY || 0),

  // Credenciales del login 
  USUARIO_VALIDO: 'admin',
  CLAVE_VALIDA: 'Admin123',

  CARPETA_REPORTES: path.join(__dirname, '..', '..', 'reports'),
  CARPETA_CAPTURAS: path.join(__dirname, '..', '..', 'reports', 'screenshots')
};