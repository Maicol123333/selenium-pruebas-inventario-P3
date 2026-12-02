const fs = require('fs');
const path = require('path');
const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const addContext = require('mochawesome/addContext');
const config = require('./config');


async function crearDriver() {
  const opciones = new chrome.Options();
  opciones.addArguments('--window-size=1366,900', '--disable-search-engine-choice-screen');
  if (config.HEADLESS) opciones.addArguments('--headless=new');

  // Selenium Manager descarga el ChromeDriver correcto automáticamente
  const driver = await new Builder().forBrowser('chrome').setChromeOptions(opciones).build();
  await driver.manage().setTimeouts({ implicit: 0, pageLoad: 30000 });
  return driver;
}

async function pausa(driver) {
  if (config.DEMO_DELAY > 0) await driver.sleep(config.DEMO_DELAY);
}

//Capturas automáticas 

async function capturar(driver, contextoMocha) {
  if (!driver) return;
  const prueba = contextoMocha.currentTest;
  const estado = prueba.state === 'passed' ? 'OK' : 'FALLO';
  const titulo = prueba.fullTitle().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const nombre = titulo.replace(/[^a-z0-9]+/gi, '_').slice(0, 120) + `_${estado}.png`;

  try {
   
    try {
      await driver.switchTo().alert().dismiss();
    } catch (_) { /* no había diálogo */ }

    const imagen = await driver.takeScreenshot();
    fs.mkdirSync(config.CARPETA_CAPTURAS, { recursive: true });
    fs.writeFileSync(path.join(config.CARPETA_CAPTURAS, nombre), imagen, 'base64');

    addContext(contextoMocha, { title: 'Captura de pantalla', value: `screenshots/${nombre}` });
  } catch (err) {
    addContext(contextoMocha, `No se pudo tomar la captura: ${err.message}`);
  }
}

//Navegación y sesión 

// Limpia localStorage desde una página neutral (styles.css) para que el login no redirija
async function prepararStorage(driver, script = '', ...args) {
  await driver.get(`${config.BASE_URL}/styles.css`);
  await driver.executeScript(`localStorage.clear(); ${script}`, ...args);
}

async function abrirLogin(driver) {
  await prepararStorage(driver);
  await driver.get(`${config.BASE_URL}/login.html`);
  await driver.wait(until.elementLocated(By.id('formLogin')), 10000);
}

async function login(driver, usuario, clave) {
  const campoUsuario = await driver.findElement(By.id('usuario'));
  const campoClave = await driver.findElement(By.id('clave'));
  await campoUsuario.clear();
  await campoUsuario.sendKeys(usuario);
  await campoClave.clear();
  await campoClave.sendKeys(clave);
  await pausa(driver);
  await driver.findElement(By.id('btnEntrar')).click();
  await pausa(driver);
}

async function leerErrorLogin(driver) {
  const mensaje = await driver.findElement(By.id('mensajeError'));
  await driver.wait(async () => (await mensaje.getText()).trim() !== '', 5000);
  return mensaje.getText();
}

// Entra al CRUD ya con sesión iniciada y con los productos que se le pasen
async function abrirInventario(driver, productos = []) {
  await prepararStorage(
    driver,
    `localStorage.setItem('sesion', JSON.stringify({ usuario: arguments[0], fecha: new Date().toISOString() }));
     localStorage.setItem('inventario_productos', JSON.stringify(arguments[1]));`,
    config.USUARIO_VALIDO,
    productos
  );
  await driver.get(`${config.BASE_URL}/index.html`);
  await driver.wait(until.elementLocated(By.css('#products-tbody tr')), 10000);
  await pausa(driver);
}

//Formulario del CRUD 

async function llenarFormulario(driver, { nombre, categoria, precio, cantidad }) {
  const campos = { nombre, categoria, precio, cantidad };
  for (const [id, valor] of Object.entries(campos)) {
    if (valor === undefined) continue;
    const campo = await driver.findElement(By.id(id));
    await campo.clear();
    if (valor !== '') await campo.sendKeys(String(valor));
  }
  await pausa(driver);
}

async function guardar(driver) {
  await driver.findElement(By.css('#product-form button[type="submit"]')).click();
  await pausa(driver);
}

// Devuelve { texto, tipo } de la alerta visible (tipo = 'success' | 'error')
async function leerAlerta(driver) {
  const alerta = await driver.findElement(By.id('alert-box'));
  await driver.wait(async () => {
    const clase = await alerta.getAttribute('class');
    return !clase.includes('hidden') && (await alerta.getText()).trim() !== '';
  }, 5000, 'No apareció ninguna alerta');
  const clase = await alerta.getAttribute('class');
  return {
    texto: await alerta.getText(),
    tipo: clase.includes('alert-error') ? 'error' : 'success'
  };
}

//Tabla 

// Devuelve las filas como arrays, nombre, categoria, precio, stock
async function leerFilas(driver) {
  const filas = await driver.findElements(By.css('#products-tbody tr'));
  const resultado = [];
  for (const fila of filas) {
    const celdas = await fila.findElements(By.css('td'));
    if (celdas.length < 5) continue; // fila de "no hay productos"
    resultado.push(await Promise.all(celdas.slice(0, 4).map((c) => c.getText())));
  }
  return resultado;
}

async function leerMensajeTablaVacia(driver) {
  const celda = await driver.findElement(By.css('#products-tbody td[colspan="5"]'));
  return celda.getText();
}

async function botonDeFila(driver, nombreProducto, claseBoton) {
  const xpath = `//tbody[@id='products-tbody']/tr[td[1][normalize-space()='${nombreProducto}']]//button[contains(@class,'${claseBoton}')]`;
  return driver.findElement(By.xpath(xpath));
}

// Espera el confirm() del navegador, lo acepta o cancela y devuelve su texto
async function responderConfirmacion(driver, aceptar) {
  await driver.wait(until.alertIsPresent(), 5000, 'No apareció el diálogo de confirmación');
  const dialogo = await driver.switchTo().alert();
  const texto = await dialogo.getText();
  await pausa(driver);
  if (aceptar) await dialogo.accept();
  else await dialogo.dismiss();
  await pausa(driver);
  return texto;
}

async function productosGuardados(driver) {
  return driver.executeScript(`return JSON.parse(localStorage.getItem('inventario_productos') || '[]');`);
}

module.exports = {
  crearDriver,
  pausa,
  capturar,
  abrirLogin,
  login,
  leerErrorLogin,
  abrirInventario,
  llenarFormulario,
  guardar,
  leerAlerta,
  leerFilas,
  leerMensajeTablaVacia,
  botonDeFila,
  responderConfirmacion,
  productosGuardados
};