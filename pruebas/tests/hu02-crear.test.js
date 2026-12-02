const assert = require('assert');
const { MENSAJES } = require('./support/datos');
const h = require('./support/helpers');

describe('HU-02: Registrar producto', function () {
  let driver;

  const productoValido = { nombre: 'Teclado Mecánico', categoria: 'Electrónica', precio: '2500', cantidad: '10' };

  before(async () => { driver = await h.crearDriver(); });
  after(async () => { if (driver) await driver.quit(); });
  beforeEach(async () => { await h.abrirInventario(driver, []); }); // inventario vacío y con sesión
  afterEach(async function () { await h.capturar(driver, this); });

  it('[Feliz] Registrar un producto con datos válidos lo agrega a la tabla', async () => {
    await h.llenarFormulario(driver, productoValido);
    await h.guardar(driver);

    const alerta = await h.leerAlerta(driver);
    assert.strictEqual(alerta.tipo, 'success');
    assert.strictEqual(alerta.texto, MENSAJES.registrado);

    const filas = await h.leerFilas(driver);
    assert.deepStrictEqual(filas, [['Teclado Mecánico', 'Electrónica', 'RD$ 2500.00', '10']]);
    assert.strictEqual((await h.productosGuardados(driver)).length, 1);
  });

  it('[Negativa] Nombre vacío muestra error y no registra el producto', async () => {
    await h.llenarFormulario(driver, { ...productoValido, nombre: '' });
    await h.guardar(driver);

    const alerta = await h.leerAlerta(driver);
    assert.strictEqual(alerta.tipo, 'error');
    assert.strictEqual(alerta.texto, MENSAJES.obligatorios);
    assert.strictEqual(await h.leerMensajeTablaVacia(driver), MENSAJES.inventarioVacio);
    assert.strictEqual((await h.productosGuardados(driver)).length, 0);
  });

  it('[Negativa] Precio vacío muestra error y no registra el producto', async () => {
    await h.llenarFormulario(driver, { ...productoValido, precio: '' });
    await h.guardar(driver);

    const alerta = await h.leerAlerta(driver);
    assert.strictEqual(alerta.tipo, 'error');
    assert.strictEqual(alerta.texto, MENSAJES.precioInvalido);
    assert.strictEqual((await h.productosGuardados(driver)).length, 0);
  });

  it('[Límite] Precio 0 es rechazado', async () => {
    await h.llenarFormulario(driver, { ...productoValido, precio: '0' });
    await h.guardar(driver);

    const alerta = await h.leerAlerta(driver);
    assert.strictEqual(alerta.tipo, 'error');
    assert.strictEqual(alerta.texto, MENSAJES.precioInvalido);
    assert.strictEqual((await h.productosGuardados(driver)).length, 0);
  });

  it('[Límite] Precio 0.01 (mínimo válido) es aceptado', async () => {
    await h.llenarFormulario(driver, { ...productoValido, precio: '0.01' });
    await h.guardar(driver);

    const alerta = await h.leerAlerta(driver);
    assert.strictEqual(alerta.tipo, 'success');
    const filas = await h.leerFilas(driver);
    assert.strictEqual(filas[0][2], 'RD$ 0.01');
  });

  it('[Límite] Cantidad -1 es rechazada', async () => {
    await h.llenarFormulario(driver, { ...productoValido, cantidad: '-1' });
    await h.guardar(driver);

    const alerta = await h.leerAlerta(driver);
    assert.strictEqual(alerta.tipo, 'error');
    assert.strictEqual(alerta.texto, MENSAJES.cantidadInvalida);
    assert.strictEqual((await h.productosGuardados(driver)).length, 0);
  });

  it('[Límite] Cantidad 0 (mínimo válido) es aceptada', async () => {
    await h.llenarFormulario(driver, { ...productoValido, cantidad: '0' });
    await h.guardar(driver);

    const alerta = await h.leerAlerta(driver);
    assert.strictEqual(alerta.tipo, 'success');
    const filas = await h.leerFilas(driver);
    assert.strictEqual(filas[0][3], '0');
  });

  it('[Límite] Cantidad decimal 1.5 es rechazada', async () => {
    await h.llenarFormulario(driver, { ...productoValido, cantidad: '1.5' });
    await h.guardar(driver);

    const alerta = await h.leerAlerta(driver);
    assert.strictEqual(alerta.tipo, 'error');
    assert.strictEqual(alerta.texto, MENSAJES.cantidadInvalida);
  });
});