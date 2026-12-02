const assert = require('assert');
const { By, until } = require('selenium-webdriver');
const config = require('./support/config');
const { MENSAJES } = require('./support/datos');
const h = require('./support/helpers');

describe('HU-01: Inicio de sesión', function () {
  let driver;

  before(async () => { driver = await h.crearDriver(); });          // abre Chrome una vez
  after(async () => { if (driver) await driver.quit(); });          // cierra Chrome al final
  beforeEach(async () => { await h.abrirLogin(driver); });          // antes de cada prueba: login limpio
  afterEach(async function () { await h.capturar(driver, this); }); // después de cada prueba: captura

  it('[Feliz] Iniciar sesión con credenciales válidas lleva al inventario', async () => {
    await h.login(driver, config.USUARIO_VALIDO, config.CLAVE_VALIDA);

    await driver.wait(until.urlContains('index.html'), 5000);
    const bienvenida = await driver.wait(until.elementLocated(By.id('usuarioActual')), 5000);
    await driver.wait(until.elementTextContains(bienvenida, config.USUARIO_VALIDO), 5000);
    assert.strictEqual(await bienvenida.getText(), `Bienvenido, ${config.USUARIO_VALIDO}`);

    const sesion = await driver.executeScript("return localStorage.getItem('sesion');");
    assert.ok(sesion, 'Debe guardarse la sesión en localStorage');
  });

  it('[Feliz] Cerrar sesión regresa al login y borra la sesión', async () => {
    await h.login(driver, config.USUARIO_VALIDO, config.CLAVE_VALIDA);
    await driver.wait(until.urlContains('index.html'), 5000);

    await driver.findElement(By.id('btnCerrarSesion')).click();
    await driver.wait(until.urlContains('login.html'), 5000);

    const sesion = await driver.executeScript("return localStorage.getItem('sesion');");
    assert.strictEqual(sesion, null);
  });

  it('[Negativa] Contraseña incorrecta muestra error y no permite entrar', async () => {
    await h.login(driver, config.USUARIO_VALIDO, 'ClaveMala99');

    assert.strictEqual(await h.leerErrorLogin(driver), MENSAJES.loginIncorrecto);
    assert.ok((await driver.getCurrentUrl()).includes('login.html'));
  });

  it('[Negativa] Entrar al inventario sin sesión redirige al login', async () => {
    await driver.get(`${config.BASE_URL}/index.html`);

    await driver.wait(until.urlContains('login.html'), 5000);
    assert.ok(await driver.findElement(By.id('formLogin')).isDisplayed());
  });

  it('[Límite] Campos vacíos no permiten iniciar sesión', async () => {
    await h.login(driver, '', '');

    assert.strictEqual(await h.leerErrorLogin(driver), MENSAJES.loginObligatorios);
    assert.ok((await driver.getCurrentUrl()).includes('login.html'));
  });

  it('[Límite] Contraseña de 5 caracteres (mínimo - 1) es rechazada', async () => {
    await h.login(driver, config.USUARIO_VALIDO, 'Adm12');

    assert.strictEqual(await h.leerErrorLogin(driver), MENSAJES.loginClaveLongitud);
  });

  it('[Límite] Usuario de 21 caracteres (máximo + 1) es rechazado', async () => {
    await h.login(driver, 'a'.repeat(21), config.CLAVE_VALIDA);

    assert.strictEqual(await h.leerErrorLogin(driver), MENSAJES.loginUsuarioLargo);
  });
});