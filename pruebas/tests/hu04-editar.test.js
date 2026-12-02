const assert = require('assert');
const { By } = require('selenium-webdriver');
const { productosBase, MENSAJES } = require('./support/datos');
const h = require('./support/helpers');

describe('HU-04: Editar producto', function () {
  let driver;

  before(async () => { driver = await h.crearDriver(); });
  after(async () => { if (driver) await driver.quit(); });
  beforeEach(async () => { await h.abrirInventario(driver, productosBase()); });
  afterEach(async function () { await h.capturar(driver, this); });

  // Hace clic en el botón "Editar" de la fila de ese producto
  async function editar(nombreProducto) {
    await (await h.botonDeFila(driver, nombreProducto, 'btn-edit')).click();
    await h.pausa(driver);
  }

  // Devuelve la fila de la tabla de ese producto
  async function filaDe(nombreProducto) {
    return (await h.leerFilas(driver)).find((f) => f[0] === nombreProducto);
  }

  it('[Feliz] Editar precio y cantidad actualiza el producto', async () => {
    await editar('Laptop HP');

    // El formulario se carga con los datos del producto
    assert.strictEqual(await driver.findElement(By.id('nombre')).getAttribute('value'), 'Laptop HP');
    const botonGuardar = await driver.findElement(By.css('#product-form button[type="submit"]'));
    assert.strictEqual(await botonGuardar.getText(), 'Actualizar Producto');

    await h.llenarFormulario(driver, { precio: '32000', cantidad: '8' });
    await h.guardar(driver);

    const alerta = await h.leerAlerta(driver);
    assert.strictEqual(alerta.tipo, 'success');
    assert.strictEqual(alerta.texto, MENSAJES.actualizado);
    assert.deepStrictEqual(await filaDe('Laptop HP'), ['Laptop HP', 'Electrónica', 'RD$ 32000.00', '8']);
    assert.strictEqual((await h.productosGuardados(driver)).length, 3, 'No debe crear un producto nuevo');
    assert.strictEqual(await botonGuardar.getText(), 'Guardar Producto');
  });

  it('[Negativa] Dejar el nombre vacío muestra error y no modifica el producto', async () => {
    await editar('Mouse Logitech');
    await h.llenarFormulario(driver, { nombre: '' });
    await h.guardar(driver);

    const alerta = await h.leerAlerta(driver);
    assert.strictEqual(alerta.tipo, 'error');
    assert.strictEqual(alerta.texto, MENSAJES.obligatorios);
    assert.deepStrictEqual(await filaDe('Mouse Logitech'), ['Mouse Logitech', 'Electrónica', 'RD$ 850.50', '20']);
  });

  it('[Negativa] Cancelar la edición no guarda cambios y limpia el formulario', async () => {
    await editar('Silla Ergonómica');
    await h.llenarFormulario(driver, { precio: '1' });
    await driver.findElement(By.id('btn-cancel')).click();
    await h.pausa(driver);

    assert.deepStrictEqual(await filaDe('Silla Ergonómica'), ['Silla Ergonómica', 'Muebles', 'RD$ 12500.00', '3']);
    assert.strictEqual(await driver.findElement(By.id('nombre')).getAttribute('value'), '');
    assert.strictEqual(await driver.findElement(By.id('btn-cancel')).isDisplayed(), false);
  });

  it('[Límite] Actualizar con precio 0 es rechazado', async () => {
    await editar('Laptop HP');
    await h.llenarFormulario(driver, { precio: '0' });
    await h.guardar(driver);

    const alerta = await h.leerAlerta(driver);
    assert.strictEqual(alerta.tipo, 'error');
    assert.strictEqual(alerta.texto, MENSAJES.precioInvalido);
    assert.strictEqual((await filaDe('Laptop HP'))[2], 'RD$ 35000.00');
  });

  it('[Límite] Actualizar con cantidad 0 (sin stock) es aceptado', async () => {
    await editar('Laptop HP');
    await h.llenarFormulario(driver, { cantidad: '0' });
    await h.guardar(driver);

    const alerta = await h.leerAlerta(driver);
    assert.strictEqual(alerta.tipo, 'success');
    assert.strictEqual((await filaDe('Laptop HP'))[3], '0');
  });
});