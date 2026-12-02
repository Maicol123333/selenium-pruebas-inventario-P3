
const fs = require('fs');
const config = require('./config');
const { iniciarServidor } = require('./servidor');

let servidor = null;

exports.mochaHooks = {
  async beforeAll() {

    fs.rmSync(config.CARPETA_CAPTURAS, { recursive: true, force: true });
    fs.mkdirSync(config.CARPETA_CAPTURAS, { recursive: true });

    if (!process.env.BASE_URL) {
      if (!fs.existsSync(config.APP_DIR)) {
        throw new Error(`No se encontró la app en ${config.APP_DIR}`);
      }
      servidor = await iniciarServidor(config.APP_DIR, config.PUERTO);
      console.log(`  App servida desde ${config.APP_DIR} en ${config.BASE_URL}\n`);
    }
  },

  async afterAll() {
    if (servidor) {
      await new Promise((resolve) => servidor.close(resolve));
    }
  }
};