export default class ProfileView {
  constructor() {
    this.app = document.getElementById("app");
  }
  render(user, bookCount = 0) {
    this.app.innerHTML = `
    <div class="profile-screen">
      <header class="profile-header">
        <button id="back-home" class="back-button">
          ← Volver
        </button>
        <h1>RemoteBook</h1>
      </header>
      <main class="profile-content">
        <section class="profile-heading">
          <h2>Mi perfil</h2>
          <p>Consulta tu información personal y administra tu cuenta.</p>
        </section>
        <section class="profile-user-card">
          <div class="profile-avatar">
            <span>👤</span>
          </div>
          <h3>${this.escapeHTML(user.name)}</h3>
          <p>${this.escapeHTML(user.email)}</p>
        </section>
        <section class="profile-statistics">
          <div class="profile-stat-card">
            <strong>${bookCount}</strong>
            <span>Libros en mi biblioteca</span>
          </div>
          <div class="profile-stat-card">
            <strong>2026</strong>
            <span>Miembro desde</span>
          </div>
        </section>
        <section class="profile-information">
          <h3>Información personal</h3>
          <div class="profile-data-item">
            <span>Nombre</span>
            <strong>${this.escapeHTML(user.name)}</strong>
          </div>
          <div class="profile-data-item">
            <span>Correo electrónico</span>
            <strong>${this.escapeHTML(user.email)}</strong>
          </div>
        </section>
        <section class="profile-options">
          <h3>Opciones de usuario</h3>
          <button type="button" id="profile-library" class="profile-option">
            <span>📚 Mi biblioteca</span>
            <span>›</span>
          </button>
          <button type="button" id="profile-settings" class="profile-option">
            <span>⚙️ Configuración</span>
            <span>›</span>
          </button>
          <button type="button" id="logout-button" class="profile-option logout-option">
            <span>↪ Cerrar sesión</span>
            <span>›</span>
          </button>
        </section>
      </main>
    </div>`;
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
