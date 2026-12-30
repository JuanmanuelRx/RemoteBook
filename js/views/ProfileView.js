export default class ProfileView {
  constructor() {
    this.app = document.getElementById("app");
  }

  render(user = {}, bookCount = 0) {
    const fullName = user.fullName || user.name || "Usuario RemoteBook";
    const nickname = user.nickname || "Sin nickname";
    const email = user.email || "Sin correo";
    const photoURL = user.photoURL || "assets/images/default-avatar.png";

    const location = [user.city, user.province, user.country]
      .filter(Boolean)
      .join(", ");

    const favoriteGenres = Array.isArray(user.favoriteGenres)
      ? user.favoriteGenres
      : [];

    const musicGenres = Array.isArray(user.musicGenres) ? user.musicGenres : [];

    const contentTypes = Array.isArray(user.contentTypes)
      ? user.contentTypes
      : [];

    const getCreationDate = (value) => {
      if (!value) return "Fecha no disponible";
      let date;
      if (typeof value.toDate === "function") {
        // Fecha procedente de Firestore Timestamp.
        date = value.toDate();
      } else if (value instanceof Date) {
        date = value;
      } else if (typeof value === "string" || typeof value === "number") {
        date = new Date(value);
      } else if (typeof value.seconds === "number") {
        // Compatibilidad con Timestamp convertido a objeto.
        date = new Date(value.seconds * 1000);
      }
      if (!date || Number.isNaN(date.getTime())) {
        return "Fecha no disponible";
      }
      return new Intl.DateTimeFormat("es-ES", {
        month: "long",
        year: "numeric",
      }).format(date);
    };

    const createdAt = getCreationDate(user.createdAt);

    const renderTags = (items, emptyText) => {
      if (!items.length) {
        return `<p class="profile-empty">${emptyText}</p>`;
      }

      return `
        <div class="profile-tags">
          ${items
            .map(
              (item) => `
            <span class="profile-tag">
              ${this.escapeHTML(item)}
            </span>
          `,
            )
            .join("")}
        </div>
      `;
    };

    this.app.innerHTML = `
      <div class="profile-screen">

        <header class="profile-header">
          <button
            id="back-home"
            class="back-button"
            type="button"
          >
            ← Volver
          </button>

          <h1>RemoteBook</h1>
        </header>

        <main class="profile-content">

          <section class="profile-heading">
            <h2>Mi perfil</h2>
            <p>
              Consulta tu información personal y administra
              tu cuenta.
            </p>
          </section>

          <!-- DATOS PRINCIPALES -->
          <section class="profile-user-card">

            <div class="profile-avatar">
              <img
                id="profile-avatar-image"
                src="${this.escapeHTML(photoURL)}"
                alt="Foto de perfil"
                onerror="this.src='assets/images/default-avatar.png'"
              >
            </div>

            <div class="profile-user-details">
              <h3>${this.escapeHTML(fullName)}</h3>
              <p>@${this.escapeHTML(nickname)}</p>
              <p>${this.escapeHTML(email)}</p>
              <button
                type="button"
                id="profile-edit"
                class="profile-option"
              >
                ✏️ Editar perfil
              </button>
            </div>
          </section>

          <!-- ESTADÍSTICAS -->
          <section class="profile-statistics">

            <div class="profile-stat-card">
              <strong>${Number(bookCount) || 0}</strong>
              <span>Libros en mi biblioteca</span>
            </div>

            <div class="profile-stat-card">
              <strong>${createdAt}</strong>
              <span>Miembro desde</span>
            </div>

          </section>

          <!-- INFORMACIÓN PERSONAL -->
          <section class="profile-information">
            <h3>Información personal</h3>

            ${this.renderDataItem("Nombre completo", fullName)}
            ${this.renderDataItem("Nickname", nickname)}
            ${this.renderDataItem("Correo electrónico", email)}
            ${this.renderDataItem("Ocupación", user.profession)}
            ${this.renderDataItem("Ubicación", location)}
            ${this.renderDataItem("Descripción", user.bio)}
          </section>

          <!-- PREFERENCIAS -->
          <section class="profile-information">
            <h3>Mis preferencias</h3>

            <div class="profile-preference-group">
              <h4>Tipos de contenido</h4>
              ${renderTags(contentTypes, "Sin preferencias seleccionadas.")}
            </div>

            <div class="profile-preference-group">
              <h4>Géneros favoritos</h4>
              ${renderTags(favoriteGenres, "Todavía no has seleccionado géneros.")}
            </div>

            <div class="profile-preference-group">
              <h4>Preferencias musicales</h4>
              ${renderTags(musicGenres, "Todavía no has seleccionado música.")}
            </div>
          </section>

          <!-- OPCIONES -->
          <section class="profile-options">
            <h3>Opciones de usuario</h3>

            <button
              type="button"
              id="profile-library"
              class="profile-option"
            >
              <span>📚 Mi biblioteca</span>
              <span>›</span>
            </button>

            <button
              type="button"
              id="profile-settings"
              class="profile-option"
            >
              <span>⚙️ Configuración</span>
              <span>›</span>
            </button>

            <button
              type="button"
              id="logout-button"
              class="profile-option logout-option"
            >
              <span>↪ Cerrar sesión</span>
              <span>›</span>
            </button>
          </section>
        </main>
      </div>
    `;
  }

  renderEdit(user = {}) {
    const escape = (value) => this.escapeHTML(value ?? "");

    const contentTypes = Array.isArray(user.contentTypes)
      ? user.contentTypes.join(", ")
      : "";

    const favoriteGenres = Array.isArray(user.favoriteGenres)
      ? user.favoriteGenres.join(", ")
      : "";

    const musicGenres = Array.isArray(user.musicGenres)
      ? user.musicGenres.join(", ")
      : "";

    this.app.innerHTML = `
      <main class="profile-screen">
        <header class="profile-header">
          <button id="cancel-profile-edit" class="back-button" type="button">
            ← Volver al perfil
          </button>
          <h1>Editar perfil</h1>
        </header>

        <section class="profile-content">
          <form id="profile-edit-form" class="profile-information">
            <h2>Foto de perfil</h2>
            <div class="profile-avatar">
              <img
                id="edit-profile-preview"
                src="assets/images/default-avatar.png"
                alt="Vista previa de la fotografía"
              >
            </div>
            <label for="edit-profile-image">Seleccionar fotografía</label>
            <input
              type="file"
              id="edit-profile-image"
              accept="image/png,image/jpeg,image/webp"
            >
            <label>
              <input type="checkbox" id="remove-profile-photo">
              Eliminar mi fotografía actual
            </label>
            <hr>
            <h2>Información personal</h2>
            <label for="edit-nickname">Nickname</label>
            <input
              id="edit-nickname"
              name="nickname"
              type="text"
              minlength="3"
              maxlength="20"
              value="${escape(user.nickname)}"
              required
            >
            <label for="edit-fullname">Nombre completo</label>
            <input
              id="edit-fullname"
              name="fullName"
              type="text"
              maxlength="100"
              value="${escape(user.fullName || user.name)}"
            >
            <label for="edit-age">Edad</label>
            <input
              id="edit-age"
              name="age"
              type="number"
              min="13"
              max="120"
              value="${escape(user.age ?? "")}"
            >
            <label for="edit-profession">Profesión</label>
            <input
              id="edit-profession"
              name="profession"
              type="text"
              value="${escape(user.profession)}"
            >
            <label for="edit-bio">Descripción personal</label>
            <textarea
              id="edit-bio"
              name="bio"
              maxlength="300"
              rows="4"
            >${escape(user.bio)}</textarea>
            <hr>
            <h2>Ubicación</h2>
            <label for="edit-country">País</label>
            <input
              id="edit-country"
              name="country"
              type="text"
              value="${escape(user.country)}"
            >
            <label for="edit-province">Provincia o región</label>
            <input
              id="edit-province"
              name="province"
              type="text"
              value="${escape(user.province)}"
            >
            <label for="edit-city">Ciudad</label>
            <input
              id="edit-city"
              name="city"
              type="text"
              value="${escape(user.city)}"
            >
            <hr>
            <h2>Preferencias</h2>
            <label for="edit-content-types">
              Tipos de contenido
            </label>
            <input
              id="edit-content-types"
              type="text"
              value="${escape(contentTypes)}"
              placeholder="libros, peliculas, series"
            >
            <label for="edit-favorite-genres">
              Géneros favoritos
            </label>
            <textarea
              id="edit-favorite-genres"
              rows="3"
            >${escape(favoriteGenres)}</textarea>
            <label for="edit-music-genres">
              Preferencias musicales
            </label>
            <textarea id="edit-music-genres" rows="3">${escape(musicGenres)}</textarea>
            <label>
              <input
                id="edit-newsletter"
                type="checkbox"
                ${user.newsletter ? "checked" : ""}
              >
              Recibir novedades de RemoteBook
            </label>
            <p id="profile-edit-message" role="status" aria-live="polite"></p>
            <button type="submit" id="save-profile-button">
              Guardar cambios
            </button>
            <button
              type="button"
              id="cancel-profile-edit-footer"
            >
              Cancelar
            </button>
          </form>
        </section>
      </main>
    `;
  }

  renderDataItem(label, value) {
    if (!value) return "";
    return `
      <div class="profile-data-item">
        <span>${this.escapeHTML(label)}</span>
        <strong>${this.escapeHTML(value)}</strong>
      </div>
    `;
  }

  escapeHTML(value) {
    return String(value ?? "").replace(
      /[&<>"']/g,
      (character) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[character],
    );
  }
}
