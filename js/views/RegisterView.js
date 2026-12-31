import {
  renderCheckboxOptions,
  renderProfessionOptions,
  GENRE_OPTIONS,
  MUSIC_OPTIONS,
  CONTENT_OPTIONS,
} from "../data/ProfileOptions.js";
export default class RegisterView {
  constructor() {
    this.app = document.getElementById("app");
  }

  render() {
    this.app.innerHTML = `
      <main class="register-page">
        <section class="register-card">

          <header class="register-header">
            <div class="register-logo">
              <img src="assets/images/remotebook-icono.png" alt="RemoteBook">
              <span>RemoteBook</span>
            </div>

            <h1>Crear una cuenta</h1>

            <p>
              Únete a RemoteBook y organiza tus libros,
              películas y series favoritas.
            </p>
          </header>

          <form id="register-form" class="register-form">

            <!-- 01. FOTO DE PERFIL -->
            <section class="register-section">
              <div class="section-heading">
                <span class="section-number">01</span>
                <div>
                  <h2>Foto de perfil</h2>
                  <p>Personaliza tu cuenta con una imagen.</p>
                </div>
              </div>

              <div class="profile-upload">
                <div class="profile-preview">
                  <img
                    id="profile-image-preview"
                    src="assets/images/default-avatar.png"
                    alt="Vista previa de la foto"
                  >
                </div>

                <div class="profile-upload-info">
                  <label
                    for="profile-image"
                    class="upload-button"
                  >
                    Seleccionar imagen
                  </label>

                  <input
                    type="file"
                    id="profile-image"
                    name="profileImage"
                    accept="image/png,image/jpeg,image/webp"
                    hidden
                  >

                  <p>PNG, JPG o WebP. Máximo 5 MB.</p>
                  <span class="optional-label">Opcional</span>
                </div>
              </div>
            </section>

            <!-- 02. CUENTA -->
            <section class="register-section">
              <div class="section-heading">
                <span class="section-number">02</span>
                <div>
                  <h2>Datos de la cuenta</h2>
                  <p>Información para acceder a RemoteBook.</p>
                </div>
              </div>

              <div class="form-grid">

                <div class="form-group">
                  <label for="register-nickname">
                    Nickname *
                  </label>

                  <input
                    type="text"
                    id="register-nickname"
                    name="nickname"
                    placeholder="Ej. lector123"
                    minlength="3"
                    maxlength="20"
                    autocomplete="username"
                    required
                  >
                </div>

                <div class="form-group">
                  <label for="register-email">
                    Correo electrónico *
                  </label>

                  <input
                    type="email"
                    id="register-email"
                    name="email"
                    placeholder="ejemplo@gmail.com"
                    autocomplete="email"
                    required
                  >
                </div>

                <div class="form-group">
                  <label for="register-password">
                    Contraseña *
                  </label>

                  <div class="password-field">
                    <input
                      type="password"
                      id="register-password"
                      name="password"
                      placeholder="Mínimo 8 caracteres"
                      minlength="8"
                      autocomplete="new-password"
                      required
                    >

                    <button
                      type="button"
                      class="password-toggle"
                      id="toggle-register-password"
                      aria-label="Mostrar contraseña"
                      aria-pressed="false"
                    >
                      Mostrar
                    </button>
                  </div>
                </div>

                <div class="form-group">
                  <label for="register-password-confirm">
                    Confirmar contraseña *
                  </label>

                  <input
                    type="password"
                    id="register-password-confirm"
                    name="passwordConfirm"
                    placeholder="Repite tu contraseña"
                    minlength="8"
                    autocomplete="new-password"
                    required
                  >
                </div>

              </div>
            </section>

            <!-- 03. INFORMACIÓN PERSONAL -->
            <section class="register-section">
              <div class="section-heading">
                <span class="section-number">03</span>
                <div>
                  <h2>Información personal</h2>
                  <p>Cuéntanos un poco sobre ti.</p>
                </div>
              </div>

              <div class="form-grid">

                <div class="form-group full-width">
                  <label for="register-fullname">
                    Nombre completo
                  </label>

                  <input
                    type="text"
                    id="register-fullname"
                    name="fullName"
                    placeholder="Nombre y apellidos"
                    autocomplete="name"
                    maxlength="100"
                  >
                </div>

                <div class="form-group">
                  <label for="register-age">Edad</label>

                  <input
                    type="number"
                    id="register-age"
                    name="age"
                    min="13"
                    max="120"
                    placeholder="Ej. 22"
                  >
                </div>

                <div class="form-group">
                  <label for="register-profession">
                    Profesión u ocupación
                  </label>

                  <select id="register-profession" name="profession">
                    ${renderProfessionOptions()}
                  </select>
                </div>

                <div class="form-group full-width">
                  <label for="register-bio">
                    Descripción personal
                  </label>

                  <textarea
                    id="register-bio"
                    name="bio"
                    rows="3"
                    maxlength="300"
                    placeholder="Cuéntanos cuáles son tus intereses..."
                  ></textarea>

                  <small>Máximo 300 caracteres.</small>
                </div>

              </div>
            </section>

            <!-- 04. UBICACIÓN -->
            <section class="register-section">
              <div class="section-heading">
                <span class="section-number">04</span>
                <div>
                  <h2>Ubicación</h2>
                  <p>Indica tu lugar de residencia si lo deseas.</p>
                </div>
              </div>

              <div class="form-grid">
                <div class="form-group">
                  <label for="register-country">País</label>
                  <select id="register-country" name="country">
                    <option value="">Cargando países...</option>
                  </select>
                </div>
                <div class="form-group">
                  <label for="register-province">Región o provincia</label>
                  <select id="register-province" name="province" disabled>
                    <option value="">Selecciona primero un país</option>
                  </select>
                </div>
                <div class="form-group full-width">
                  <label for="register-city">Ciudad</label>
                  <select id="register-city" name="city" disabled>
                    <option value="">Selecciona primero una región</option>
                  </select>
                </div>
              </div>

              <p class="privacy-note">
                🔒 No solicitamos tu dirección exacta ni el número
                de tu vivienda. Estos datos son opcionales.
              </p>
            </section>

            <!-- 05. PREFERENCIAS -->
            <section class="register-section">
              <div class="section-heading">
                <span class="section-number">05</span>
                <div>
                  <h2>Tus preferencias</h2>
                  <p>
                    Personaliza las recomendaciones de RemoteBook.
                  </p>
                </div>
              </div>

              <div class="form-group">
                <label>Contenido favorito</label>

                <div class="preference-options">
                  ${renderCheckboxOptions("contentTypes", CONTENT_OPTIONS)}
                </div>
              </div>

              <div class="form-group">
                <label>Géneros favoritos</label>
                <small>
                  Puedes seleccionar varios géneros.
                </small>
                <div class="preference-options">
                  ${renderCheckboxOptions("favoriteGenres", GENRE_OPTIONS)}
                </div>
              </div>

              <div class="form-group">
                <label>Preferencias musicales</label>
                <small>
                  Opcional. Se utilizarán para personalizar
                  las recomendaciones musicales.
                </small>
                <div class="preference-options">
                  ${renderCheckboxOptions("musicGenres", MUSIC_OPTIONS)}
                </div>
              </div>

              <p class="privacy-note">
                Las preferencias musicales no seleccionan
                automáticamente una canción de fondo.
                Esa selección seguirá estando en Configuración.
              </p>
            </section>

            <!-- 06. CONSENTIMIENTO -->
            <section class="register-legal">

              <label class="legal-option">
                <input
                  type="checkbox"
                  id="register-terms"
                  name="terms"
                  required
                >

                <span>
                  He leído y acepto las condiciones de uso y
                  la política de privacidad. *
                </span>
              </label>

              <label class="legal-option">
                <input
                  type="checkbox"
                  id="register-news"
                  name="newsletter"
                >

                <span>
                  Quiero recibir novedades y recomendaciones
                  de RemoteBook. (Opcional)
                </span>
              </label>

            </section>

            <p
              id="register-message"
              class="register-message"
              role="status"
              aria-live="polite"
            ></p>

            <div class="register-actions">
              <button
                type="submit"
                class="register-submit"
                id="register-submit"
              >
                Crear cuenta
              </button>
              <p>
                ¿Ya tienes una cuenta?
                <a href="#" id="go-to-login">
                  Iniciar sesión
                </a>
              </p>
            </div>

            <div class="social-auth register-social-auth">
              <div class="social-divider">
                <span>O regístrate con</span>
              </div>
              <button
                type="button"
                id="register-google"
                class="social-auth-button google-button"
              >
                <span class="social-google-icon">G</span>
                Registrarse con Google
              </button>
              <button
                type="button"
                id="register-facebook"
                class="social-auth-button facebook-button"
              >
                <span class="social-facebook-icon">f</span>
                Registrarse con Facebook
              </button>
            </div>

          </form>
        </section>
      </main>
    `;
  }
}
