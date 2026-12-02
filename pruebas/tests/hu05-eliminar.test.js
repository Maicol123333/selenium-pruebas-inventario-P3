const assert = require('assert');
const { By } = require('selenium-webdriver');
const { productosBase, MENSAJES } = require('./support/datos');
const h = require('./support/helpers');

describe('HU-05: Eliminar producto', function () {
  let driver;

  before(async () => { driver = await h.crearDriver(); });
  after(async () => { if (driver) await driver.quit(); });
  afterEach(async function () { await h.capturar(driver, this); });

  // Hace clic en "Eliminar" y responde la ventana de confirmación (aceptar o cancelar)
  async function eliminar(nombreProducto, aceptar) {
    await (await h.botonDeFila(driver, nombreProducto, 'btn-delete')).click();
    return h.responderConfirmacion(driver, aceptar);
  }

  it('[Feliz] Eliminar un producto confirmando lo quita de la tabla', async () => {
    await h.abrirInventario(driver, productosBase());

    const textoDialogo = await eliminar('Laptop HP', true);
    assert.strictEqual(textoDialogo, MENSAJES.confirmarEliminar);

    const alerta = await h.leerAlerta(driver);
    assert.strictEqual(alerta.tipo, 'success');
    assert.strictEqual(alerta.texto, MENSAJES.eliminado);

    const nombres = (await h.leerFilas(driver)).map((f) => f[0]);
    assert.deepStrictEqual(nombres, ['Mouse Logitech', 'Silla Ergonómica']);
  });

  it('[Negativa] Cancelar la confirmación no elimina el producto', async () => {
    await h.abrirInventario(driver, productosBase());

    await eliminar('Laptop HP', false);

    assert.strictEqual((await h.leerFilas(driver)).length, 3);
    assert.strictEqual((await h.productosGuardados(driver)).length, 3);
    const claseAlerta = await driver.findElement(By.id('alert-box')).getAttribute('class');
    assert.ok(claseAlerta.includes('hidden'), 'No debe mostrarse mensaje de eliminado');
  });

  it('[Límite] Eliminar el único producto deja el inventario vacío', async () => {
    await h.abrirInventario(driver, productosBase().slice(0, 1));

    await eliminar('Laptop HP', true);

    assert.strictEqual(await h.leerMensajeTablaVacia(driver), MENSAJES.inventarioVacio);
    assert.strictEqual((await h.productosGuardados(driver)).length, 0);
  });

  it('[Límite] Eliminar el producto que se está editando cancela la edición', async () => {
    await h.abrirInventario(driver, productosBase());

    await (await h.botonDeFila(driver, 'Mouse Logitech', 'btn-edit')).click();
    await h.pausa(driver);
    await eliminar('Mouse Logitech', true);

    assert.strictEqual(await driver.findElement(By.id('nombre')).getAttribute('value'), '');
    const botonGuardar = await driver.findElement(By.css('#product-form button[type="submit"]'));
    assert.strictEqual(await botonGuardar.getText(), 'Guardar Producto');
    assert.strictEqual((await h.leerFilas(driver)).length, 2);
  });
});