const assert = require('assert');
const { By } = require('selenium-webdriver');
const { productosBase, MENSAJES } = require('./support/datos');
const h = require('./support/helpers');

describe('HU-03: Consultar y buscar productos', function () {
  let driver;

  before(async () => { driver = await h.crearDriver(); });
  after(async () => { if (driver) await driver.quit(); });
  afterEach(async function () { await h.capturar(driver, this); });

  // Escribe en el buscador de la tabla
  async function buscar(texto) {
    const buscador = await driver.findElement(By.id('search-input'));
    await buscador.clear();
    await buscador.sendKeys(texto);
    await h.pausa(driver);
  }

  it('[Feliz] La tabla muestra todos los productos registrados con su formato', async () => {
    await h.abrirInventario(driver, productosBase());

    const filas = await h.leerFilas(driver);
    assert.deepStrictEqual(filas, [
      ['Laptop HP', 'Electrónica', 'RD$ 35000.00', '5'],
      ['Mouse Logitech', 'Electrónica', 'RD$ 850.50', '20'],
      ['Silla Ergonómica', 'Muebles', 'RD$ 12500.00', '3']
    ]);
  });

  it('[Feliz] Buscar por categoría (sin importar mayúsculas) filtra la tabla', async () => {
    await h.abrirInventario(driver, productosBase());
    await buscar('MUEBLES');

    const filas = await h.leerFilas(driver);
    assert.strictEqual(filas.length, 1);
    assert.strictEqual(filas[0][0], 'Silla Ergonómica');
  });

  it('[Negativa] Buscar un producto que no existe muestra mensaje sin resultados', async () => {
    await h.abrirInventario(driver, productosBase());
    await buscar('xyz123');

    assert.strictEqual((await h.leerFilas(driver)).length, 0);
    assert.strictEqual(await h.leerMensajeTablaVacia(driver), MENSAJES.sinResultados);
  });

  it('[Límite] Inventario vacío muestra el mensaje correspondiente', async () => {
    await h.abrirInventario(driver, []);

    assert.strictEqual((await h.leerFilas(driver)).length, 0);
    assert.strictEqual(await h.leerMensajeTablaVacia(driver), MENSAJES.inventarioVacio);
  });

  it('[Límite] Búsqueda con solo espacios muestra todos los productos', async () => {
    await h.abrirInventario(driver, productosBase());
    await buscar('     ');

    assert.strictEqual((await h.leerFilas(driver)).length, 3);
  });
});