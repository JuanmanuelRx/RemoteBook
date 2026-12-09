export default class LoginView {
  constructor() {
    this.app = document.getElementById("app");
  }

  render() {
    this.app.innerHTML = `
      <div class="login-screen">
        <main class="login-container">
          <header class="login-header">
            <img src="assets/images/remotebook-icono.png" alt="Logo RemoteBook" class="login-logo">
            <h1>RemoteBook</h1>
            <p>Tu biblioteca, siempre contigo</p>
          </header>
          <section class="login-card">
            <div class="login-heading">
              <h2>Iniciar sesión</h2>
              <p>Accede a tu espacio personal y consulta tu biblioteca.</p>
            </div>
            <form id="login-form">
              <div class="login-group">
                <label for="login-email">Correo electrónico</label>
                <input
                  type="email"
                  id="login-email"
                  placeholder="usuario@correo.com"
                  autocomplete="username"
                  required
                >
              </div>
              <div class="login-group">
                <label for="login-password">Contraseña</label>
                <input
                  type="password"
                  id="login-password"
                  placeholder="Introduce tu contraseña"
                  autocomplete="current-password"
                  required
                >
              </div>
              <button type="submit" class="login-button">
                Iniciar sesión
              </button>
              <p id="login-message" class="login-message" aria-live="polite"></p>
            </form>
          </section>
          <footer class="login-footer">
            <p>© 2026 RemoteBook</p>
          </footer>
        </main>
      </div>
    `;
  }
}
