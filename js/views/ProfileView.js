export default class ProfileView {
  constructor() {
    this.app = document.getElementById("app");
  }

  render(user = {}, bookCount = 0) {
    const fullName = user.fullName || user.name || "Usuario RemoteBook";
    const nickname = user.nickname || "Sin nickname";
    const email = user.email || "Sin correo";
    const photoURL = user.photoURL || "assets/images/default-avatar.png";

    const location = [
      user.city,
      user.province,
      user.country
    ].filter(Boolean).join(", ");

    const favoriteGenres = Array.isArray(user.favoriteGenres)
      ? user.favoriteGenres
      : [];

    const musicGenres = Array.isArray(user.musicGenres)
      ? user.musicGenres
      : [];

    const contentTypes = Array.isArray(user.contentTypes)
      ? user.contentTypes
      : [];

    const createdAt = user.createdAt
      ? new Date(user.createdAt).getFullYear()
      : "—";

    const renderTags = (items, emptyText) => {
      if (!items.length) {
        return `<p class="profile-empty">${emptyText}</p>`;
      }

      return `
        <div class="profile-tags">
          ${items.map(item => `
            <span class="profile-tag">
              ${this.escapeHTML(item)}
            </span>
          `).join("")}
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
                src="${this.escapeHTML(photoURL)}"
                alt="Foto de perfil"
                onerror="this.src='assets/images/default-avatar.png'"
              >
            </div>

            <div class="profile-user-details">
              <h3>${this.escapeHTML(fullName)}</h3>
              <p>@${this.escapeHTML(nickname)}</p>
              <p>${this.escapeHTML(email)}</p>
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
      character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      })[character]
    );
  }
}