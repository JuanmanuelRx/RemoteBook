
export default class RegisterView {
  render() {
    return `
      <main class="register-page">
        <section class="register-card">

          <header class="register-header">
            <a href="#" class="register-logo">
              <img
                src="assets/images/remotebook-icono.png"
                alt="RemoteBook"
              >
              <span>RemoteBook</span>
            </a>

            <h1>Crear una cuenta</h1>
            <p>
              Únete a RemoteBook y organiza tus libros,
              películas y series favoritas.
            </p>
          </header>

          <form id="register-form" class="register-form">

            <!-- 1. FOTO DE PERFIL -->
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
                    alt="Vista previa de la foto de perfil"
                  >
                </div>

                <div class="profile-upload-info">
                  <label for="profile-image" class="upload-button">
                    <span>Seleccionar imagen</span>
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

            <!-- 2. CUENTA -->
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
                    Nickname <span>*</span>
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
                    Correo electrónico <span>*</span>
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
                    Contraseña <span>*</span>
                  </label>
                  <input
                    type="password"
                    id="register-password"
                    name="password"
                    placeholder="Mínimo 8 caracteres"
                    minlength="8"
                    autocomplete="new-password"
                    required
                  >
                </div>

                <div class="form-group">
                  <label for="register-password-confirm">
                    Confirmar contraseña <span>*</span>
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

            <!-- 3. INFORMACIÓN PERSONAL -->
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
                    placeholder="Ej. 22"
                    min="13"
                    max="120"
                  >
                </div>

                <div class="form-group">
                  <label for="register-profession">
                    Profesión u ocupación
                  </label>
                  <select
                    id="register-profession"
                    name="profession"
                  >
                    <option value="">Selecciona una opción</option>
                    <option value="estudiante">Estudiante</option>
                    <option value="trabajador">Trabajador/a</option>
                    <option value="autonomo">Autónomo/a</option>
                    <option value="desempleado">Desempleado/a</option>
                    <option value="jubilado">Jubilado/a</option>
                    <option value="otro">Otro</option>
                    <option value="no-indicar">Prefiero no indicarlo</option>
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

            <!-- 4. UBICACIÓN -->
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
                  <input
                    type="text"
                    id="register-country"
                    name="country"
                    placeholder="Ej. España"
                    autocomplete="country-name"
                  >
                </div>

                <div class="form-group">
                  <label for="register-province">
                    Provincia o región
                  </label>
                  <input
                    type="text"
                    id="register-province"
                    name="province"
                    placeholder="Ej. Madrid"
                  >
                </div>

                <div class="form-group full-width">
                  <label for="register-city">Ciudad o localidad</label>
                  <input
                    type="text"
                    id="register-city"
                    name="city"
                    placeholder="Ej. Getafe"
                  >
                </div>

              </div>

              <p class="privacy-note">
                <span aria-hidden="true">🔒</span>
                No solicitamos tu dirección exacta ni el número de tu
                vivienda. Estos datos son opcionales.
              </p>
            </section>

            <!-- 5. PREFERENCIAS -->
            <section class="register-section">
              <div class="section-heading">
                <span class="section-number">05</span>
                <div>
                  <h2>Tus preferencias</h2>
                  <p>Selecciona el contenido que más te interesa.</p>
                </div>
              </div>

              <div class="form-group">
                <label>Contenido favorito</label>

                <div class="preference-options">
                  <label class="preference-option">
                    <input type="checkbox" name="contentTypes" value="libros">
                    <span>📚 Libros</span>
                  </label>

                  <label class="preference-option">
                    <input type="checkbox" name="contentTypes" value="peliculas">
                    <span>🎬 Películas</span>
                  </label>

                  <label class="preference-option">
                    <input type="checkbox" name="contentTypes" value="series">
                    <span>📺 Series</span>
                  </label>

                  <label class="preference-option">
                    <input type="checkbox" name="contentTypes" value="audiolibros">
                    <span>🎧 Audiolibros</span>
                  </label>
                </div>
              </div>

              <div class="form-group">
                <label for="register-favorite-genre">
                  Género favorito
                </label>
                <select
                  id="register-favorite-genre"
                  name="favoriteGenre"
                >
                  <option value="">Selecciona un género</option>
                  <option value="aventura">Aventura</option>
                  <option value="ciencia-ficcion">Ciencia ficción</option>
                  <option value="fantasia">Fantasía</option>
                  <option value="misterio">Misterio</option>
                  <option value="novela-negra">Novela negra</option>
                  <option value="romance">Romance</option>
                  <option value="suspense">Suspense</option>
                  <option value="terror">Terror</option>
                  <option value="thriller">Thriller</option>
                  <option value="otros">Otros</option>
                </select>
              </div>
            </section>

            <!-- CONSENTIMIENTO -->
            <section class="register-legal">
              <label class="legal-option">
                <input
                  type="checkbox"
                  id="register-terms"
                  name="terms"
                  required
                >
                <span>
                  He leído y acepto las condiciones de uso y la política
                  de privacidad. <span>*</span>
                </span>
              </label>

              <label class="legal-option">
                <input
                  type="checkbox"
                  id="register-news"
                  name="newsletter"
                >
                <span>
                  Quiero recibir novedades y recomendaciones de RemoteBook.
                  (Opcional)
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
              <button type="submit" class="register-submit">
                Crear cuenta
              </button>

              <p>
                ¿Ya tienes una cuenta?
                <a href="#" id="go-to-login">Iniciar sesión</a>
              </p>
            </div>

          </form>
        </section>
      </main>
    `;
  }
}
