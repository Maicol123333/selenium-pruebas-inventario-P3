// ---------- Configuración ----------
const USUARIO_ADMIN = 'admin';       // usuario de prueba que siempre existe
const CLAVE_ADMIN = 'Admin123';

// Límites (útiles para las pruebas de límite)
const MIN_USUARIO = 3;
const MAX_USUARIO = 20;
const MIN_CLAVE = 6;
const MAX_CLAVE = 20;

const CLAVE_USUARIOS = 'usuarios';   // localStorage: lista de cuentas registradas
const PAGINA_INICIO = 'index.html';  // página a la que se va después de entrar

// Si ya hay sesión, ir directo al CRUD
if (localStorage.getItem('sesion')) {
  window.location.href = PAGINA_INICIO;
}

// ---------- Utilidades ----------
const $ = (id) => document.getElementById(id);

// Hash SHA-256 para no guardar la contraseña en texto plano (si el navegador lo permite).
async function hashClave(texto) {
  if (window.crypto && crypto.subtle) {
    const datos = new TextEncoder().encode(texto);
    const hash = await crypto.subtle.digest('SHA-256', datos);
    return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  return 'plano:' + texto; // respaldo si el navegador no tiene crypto.subtle
}

function leerUsuarios() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_USUARIOS)) || [];
  } catch (_) {
    return [];
  }
}
function guardarUsuarios(lista) {
  localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(lista));
}

// Asegura que el usuario admin exista (también después de limpiar localStorage)
const listo = (async () => {
  const lista = leerUsuarios();
  if (!lista.some((u) => u.usuario.toLowerCase() === USUARIO_ADMIN)) {
    lista.push({ usuario: USUARIO_ADMIN, clave: await hashClave(CLAVE_ADMIN), creado: new Date().toISOString() });
    guardarUsuarios(lista);
  }
})();

function mostrar(elemento, texto, ok = false) {
  elemento.textContent = '';
  elemento.classList.toggle('ok', ok);
  // Reinicia la animación aunque el texto sea el mismo
  void elemento.offsetWidth;
  elemento.textContent = texto;
}

function iniciarSesion(usuario) {
  localStorage.setItem('sesion', JSON.stringify({ usuario, fecha: new Date().toISOString() }));
  window.location.href = PAGINA_INICIO;
}

// ---------- Pestañas Entrar / Crear cuenta ----------
const tabs = $('tabs');
function cambiarVista(vista) {
  const esLogin = vista === 'login';
  tabs.classList.toggle('registro', !esLogin);
  $('tabLogin').classList.toggle('activa', esLogin);
  $('tabRegistro').classList.toggle('activa', !esLogin);
  $('vistaLogin').classList.toggle('activa', esLogin);
  $('vistaRegistro').classList.toggle('activa', !esLogin);
}
$('tabLogin').addEventListener('click', () => cambiarVista('login'));
$('tabRegistro').addEventListener('click', () => cambiarVista('registro'));

// ---------- Mostrar / ocultar contraseña ----------
document.querySelectorAll('.ojo').forEach((boton) => {
  boton.addEventListener('click', () => {
    const campo = $(boton.dataset.ojo);
    const ver = campo.type === 'password';
    campo.type = ver ? 'text' : 'password';
    boton.setAttribute('aria-label', ver ? 'Ocultar contraseña' : 'Mostrar contraseña');
    boton.style.color = ver ? '#6366f1' : '';
  });
});

// ---------- INICIO DE SESIÓN ----------
const formLogin = $('formLogin');
const mensajeError = $('mensajeError');

formLogin.addEventListener('submit', async (e) => {
  e.preventDefault();
  mostrar(mensajeError, '');

  const usuario = $('usuario').value.trim();
  const clave = $('clave').value;

  // Validaciones
  if (usuario === '' || clave === '') {
    mostrar(mensajeError, 'Usuario y contraseña son obligatorios.');
    return;
  }
  if (usuario.length > MAX_USUARIO) {
    mostrar(mensajeError, `El usuario no puede tener más de ${MAX_USUARIO} caracteres.`);
    return;
  }
  if (clave.length < MIN_CLAVE || clave.length > MAX_CLAVE) {
    mostrar(mensajeError, `La contraseña debe tener entre ${MIN_CLAVE} y ${MAX_CLAVE} caracteres.`);
    return;
  }

  // Credenciales: el usuario debe existir y la contraseña coincidir
  await listo;
  const cuenta = leerUsuarios().find((u) => u.usuario.toLowerCase() === usuario.toLowerCase());
  const hash = await hashClave(clave);
  if (!cuenta || cuenta.clave !== hash) {
    mostrar(mensajeError, 'Usuario o contraseña incorrectos.');
    return;
  }

  // Login correcto
  $('btnEntrar').classList.add('cargando');
  setTimeout(() => iniciarSesion(cuenta.usuario), 350);
});

// ---------- REGISTRO ----------
const formRegistro = $('formRegistro');
const mensajeRegistro = $('mensajeRegistro');
const REGEX_USUARIO = /^[A-Za-z0-9._]+$/;

function errorUsuario(valor) {
  if (valor.length < MIN_USUARIO || valor.length > MAX_USUARIO) {
    return `El usuario debe tener entre ${MIN_USUARIO} y ${MAX_USUARIO} caracteres.`;
  }
  if (!REGEX_USUARIO.test(valor)) {
    return 'El usuario solo puede tener letras, números, punto o guion bajo.';
  }
  return '';
}

function marcar(input, estado) {
  input.classList.toggle('valido', estado === 'ok');
  input.classList.toggle('invalido', estado === 'mal');
}

// Comentarios en vivo mientras se escribe
$('regUsuario').addEventListener('input', () => {
  const valor = $('regUsuario').value.trim();
  const ayuda = $('ayudaUsuario');
  if (valor === '') {
    ayuda.textContent = `De ${MIN_USUARIO} a ${MAX_USUARIO} caracteres: letras, números, punto o guion bajo.`;
    ayuda.className = 'ayuda';
    marcar($('regUsuario'), '');
    return;
  }
  const error = errorUsuario(valor);
  const existe = !error && leerUsuarios().some((u) => u.usuario.toLowerCase() === valor.toLowerCase());
  if (error) {
    ayuda.textContent = error; ayuda.className = 'ayuda mal'; marcar($('regUsuario'), 'mal');
  } else if (existe) {
    ayuda.textContent = 'Ese usuario ya está en uso.'; ayuda.className = 'ayuda mal'; marcar($('regUsuario'), 'mal');
  } else {
    ayuda.textContent = '¡Usuario disponible!'; ayuda.className = 'ayuda bien'; marcar($('regUsuario'), 'ok');
  }
});

function fortaleza(clave) {
  let puntos = 0;
  if (clave.length >= MIN_CLAVE) puntos++;
  if (/[a-z]/.test(clave) && /[A-Z]/.test(clave)) puntos++;
  if (/\d/.test(clave)) puntos++;
  if (/[^A-Za-z0-9]/.test(clave) || clave.length >= 12) puntos++;
  return clave.length === 0 ? 0 : Math.max(1, puntos);
}

function actualizarClaves() {
  const clave = $('regClave').value;
  const nivel = fortaleza(clave);
  const textos = ['Entre 6 y 20 caracteres.', 'Débil', 'Regular', 'Buena', '¡Excelente!'];
  $('fuerza').dataset.n = nivel;
  $('fuerzaTxt').textContent = clave.length > MAX_CLAVE ? `Máximo ${MAX_CLAVE} caracteres.` : textos[nivel];
  marcar($('regClave'), clave === '' ? '' : (clave.length >= MIN_CLAVE && clave.length <= MAX_CLAVE ? 'ok' : 'mal'));

  const clave2 = $('regClave2').value;
  const ayuda = $('ayudaClave2');
  if (clave2 === '') {
    ayuda.textContent = ''; ayuda.className = 'ayuda'; marcar($('regClave2'), '');
  } else if (clave2 === clave) {
    ayuda.textContent = 'Las contraseñas coinciden.'; ayuda.className = 'ayuda bien'; marcar($('regClave2'), 'ok');
  } else {
    ayuda.textContent = 'Las contraseñas no coinciden.'; ayuda.className = 'ayuda mal'; marcar($('regClave2'), 'mal');
  }
}
$('regClave').addEventListener('input', actualizarClaves);
$('regClave2').addEventListener('input', actualizarClaves);

formRegistro.addEventListener('submit', async (e) => {
  e.preventDefault();
  mostrar(mensajeRegistro, '');

  const usuario = $('regUsuario').value.trim();
  const clave = $('regClave').value;
  const clave2 = $('regClave2').value;

  if (usuario === '' || clave === '' || clave2 === '') {
    mostrar(mensajeRegistro, 'Todos los campos son obligatorios.');
    return;
  }
  const errUsuario = errorUsuario(usuario);
  if (errUsuario) {
    mostrar(mensajeRegistro, errUsuario);
    return;
  }
  if (clave.length < MIN_CLAVE || clave.length > MAX_CLAVE) {
    mostrar(mensajeRegistro, `La contraseña debe tener entre ${MIN_CLAVE} y ${MAX_CLAVE} caracteres.`);
    return;
  }
  if (clave !== clave2) {
    mostrar(mensajeRegistro, 'Las contraseñas no coinciden.');
    return;
  }

  await listo;
  const lista = leerUsuarios();
  if (lista.some((u) => u.usuario.toLowerCase() === usuario.toLowerCase())) {
    mostrar(mensajeRegistro, 'Ese usuario ya existe. Elige otro.');
    return;
  }

  lista.push({ usuario, clave: await hashClave(clave), creado: new Date().toISOString() });
  guardarUsuarios(lista);

  // Cuenta creada: pasa a la pestaña de login con el usuario ya escrito
  formRegistro.reset();
  actualizarClaves();
  ['regUsuario', 'regClave', 'regClave2'].forEach((id) => marcar($(id), ''));
  $('ayudaUsuario').className = 'ayuda';
  $('ayudaUsuario').textContent = `De ${MIN_USUARIO} a ${MAX_USUARIO} caracteres: letras, números, punto o guion bajo.`;

  cambiarVista('login');
  $('usuario').value = usuario;
  $('clave').value = '';
  mostrar(mensajeError, `¡Cuenta creada! Ahora inicia sesión como "${usuario}".`, true);
  $('clave').focus();
});
