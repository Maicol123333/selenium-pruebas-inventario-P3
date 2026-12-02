// Productos que se cargan en localStorage antes de cada prueba del CRUD
const PRODUCTOS_BASE = [
  { id: '1001', nombre: 'Laptop HP', categoria: 'Electrónica', precio: 35000, cantidad: 5 },
  { id: '1002', nombre: 'Mouse Logitech', categoria: 'Electrónica', precio: 850.5, cantidad: 20 },
  { id: '1003', nombre: 'Silla Ergonómica', categoria: 'Muebles', precio: 12500, cantidad: 3 }
];


const MENSAJES = {
  registrado: 'Producto registrado correctamente.',
  actualizado: 'Producto actualizado correctamente.',
  eliminado: 'Producto eliminado correctamente.',
  obligatorios: 'El nombre y la categoría del producto son obligatorios.',
  precioInvalido: 'El precio debe ser un número mayor a 0.',
  cantidadInvalida: 'La cantidad debe ser un número entero mayor o igual a 0.',
  inventarioVacio: 'No hay productos registrados en el inventario.',
  sinResultados: 'No se encontraron productos que coincidan con la búsqueda.',
  confirmarEliminar: '¿Seguro que deseas eliminar este producto?',

  loginObligatorios: 'Usuario y contraseña son obligatorios.',
  loginIncorrecto: 'Usuario o contraseña incorrectos.',
  loginUsuarioLargo: 'El usuario no puede tener más de 20 caracteres.',
  loginClaveLongitud: 'La contraseña debe tener entre 6 y 20 caracteres.'
};

// Devuelve una copia nueva cada vez, para que una prueba no afecte a otra
const productosBase = () => JSON.parse(JSON.stringify(PRODUCTOS_BASE));

module.exports = { productosBase, MENSAJES };