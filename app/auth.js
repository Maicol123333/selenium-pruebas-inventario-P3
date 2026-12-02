// Incluye este archivo en tu página del CRUD (index.html), ANTES de tus otros scripts:
//   <script src="auth.js"></script>
//
// Y agrega en el HTML del CRUD un botón para cerrar sesión:
//   <span id="usuarioActual"></span>
//   <button id="btnCerrarSesion">Cerrar sesión</button>

// Protege la página: si no hay sesión, manda al login
const sesion = JSON.parse(localStorage.getItem('sesion'));
if (!sesion) {
  window.location.href = 'login.html';
}

document.addEventListener('DOMContentLoaded', () => {
  const lblUsuario = document.getElementById('usuarioActual');
  if (lblUsuario && sesion) {
    lblUsuario.textContent = `Bienvenido, ${sesion.usuario}`;
  }

  const btnCerrar = document.getElementById('btnCerrarSesion');
  if (btnCerrar) {
    btnCerrar.addEventListener('click', () => {
      localStorage.removeItem('sesion');
      window.location.href = 'login.html';
    });
  }
});
