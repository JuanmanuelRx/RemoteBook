export default class LoginView {
  constructor() {
    this.app = document.getElementById("app");
  }

  render() {
    this.app.innerHTML = `
      <div class="login-screen">
        <main class="login-container">

          <header class="login-header">
            <img
              src="assets/images/remotebook-icono.png"
              alt="Logo RemoteBook"
              class="login-logo"
            >
            <h1>RemoteBook</h1>
            <p>Tu biblioteca, siempre contigo</p>
          </header>

          <section class="login-card">
            <div class="login-heading">
              <h2>Iniciar sesión</h2>
              <p>
                Accede a tu espacio personal y consulta
                tu biblioteca.
              </p>
            </div>

            <form id="login-form">

              <div class="login-group">
                <label for="login-email">
                  Correo electrónico
                </label>

                <input
                  type="email"
                  id="login-email"
                  name="email"
                  placeholder="usuario@correo.com"
                  autocomplete="username"
                  required
                >
              </div>

              <div class="login-group">
                <label for="login-password">
                  Contraseña
                </label>

                <div class="password-field">
                  <input
                    type="password"
                    id="login-password"
                    name="password"
                    placeholder="Introduce tu contraseña"
                    autocomplete="current-password"
                    required
                  >

                  <button
                    type="button"
                    class="password-toggle"
                    id="toggle-login-password"
                    aria-label="Mostrar contraseña"
                    aria-pressed="false"
                  >
                    Mostrar
                  </button>
                </div>
              </div>

              <button
                type="submit"
                class="login-button"
                id="login-submit"
              >
                Iniciar sesión
              </button>

              <p
                id="login-message"
                class="login-message"
                role="status"
                aria-live="polite"
              ></p>
            </form>

            <div class="social-auth">
              <div class="social-divider">
                <span>O continúa con</span>
              </div>
              <button
                type="button"
                id="login-google"
                class="social-auth-button google-button"
              >
                <span class="social-google-icon">G</span>
                Continuar con Google
              </button>
              <button
                type="button"
                id="login-facebook"
                class="social-auth-button facebook-button"
              >
                <span class="social-facebook-icon">f</span>
                Continuar con Facebook
              </button>
            </div>

            <div class="login-register">
              <p>¿Todavía no tienes una cuenta?</p>

              <button
                type="button"
                id="go-to-register"
              >
                Registrar como usuario
              </button>
            </div>
          </section>

          <footer class="login-footer">
            <p>© 2026 RemoteBook</p>
          </footer>

        </main>
      </div>
    `;
  }
}

