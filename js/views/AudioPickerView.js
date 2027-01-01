export default class AudioPickerView {
  constructor() {
    this.app = document.getElementById("app");
    this.activeTab = "personal";
  }

  render({
    effects = [],
    personalTracks = [],
    settings = {},
  } = {}) {
    this.effects = effects;
    this.personalTracks = personalTracks;
    this.settings = settings;

    this.renderModal();
  }

  renderModal() {
    const audio = this.settings.audio || {};
    const selectedEffectId = audio.soundEffectId || "";

    const modal = document.createElement("div");
    modal.className = "audio-picker-overlay";
    modal.id = "audio-picker-overlay";

    modal.innerHTML = `
      <section class="audio-picker-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="audio-picker-title">

        <header class="audio-picker-header">
          <div>
            <span class="audio-picker-eyebrow">REMOTEBOOK AUDIO</span>
            <h2 id="audio-picker-title">Mi colección de audio</h2>
            <p>Gestiona tus canciones y efectos de sonido.</p>
          </div>

          <button type="button"
            class="audio-picker-close"
            data-audio-action="close"
            aria-label="Cerrar">
            ✕
          </button>
        </header>

        <div class="audio-picker-tabs">
          <button type="button"
            class="audio-picker-tab ${this.activeTab === "personal" ? "active" : ""}"
            data-audio-tab="personal">
            📁 Mi música
          </button>

          <button type="button"
            class="audio-picker-tab ${this.activeTab === "effects" ? "active" : ""}"
            data-audio-tab="effects">
            🔊 Efectos
          </button>
        </div>

        <main class="audio-picker-content">
          ${
            this.activeTab === "effects"
              ? this.renderEffects(selectedEffectId)
              : this.renderPersonalMusic()
          }
        </main>

        <footer class="audio-picker-footer">
          <button type="button"
            class="secondary-setting-button"
            data-audio-action="close">
            Cerrar
          </button>
        </footer>
      </section>
    `;

    document.getElementById("audio-picker-overlay")?.remove();
    this.app.appendChild(modal);
  }

  renderPersonalMusic() {
    const audio = this.settings.audio || {};
    const selectedId = audio.personalMusicId || "";

    return `
      <section class="audio-picker-section">

        <div class="audio-picker-section-heading">
          <div>
            <h3>Mi música personal</h3>
            <p>Guarda y administra tus propios archivos de audio.</p>
          </div>
        </div>

        <div class="audio-picker-options">

          <label class="audio-picker-option">
            <span>
              <strong>Activar música personal</strong>
              <small>Reproduce la canción seleccionada.</small>
            </span>
            <input type="checkbox"
              id="audio-music-enabled"
              ${audio.musicEnabled ? "checked" : ""}>
          </label>

          <label class="audio-picker-option">
            <span>
              <strong>Reproducción en bucle</strong>
              <small>Repetir la canción al terminar.</small>
            </span>
            <input type="checkbox"
              id="audio-music-loop"
              ${audio.loop !== false ? "checked" : ""}>
          </label>

          <label class="audio-picker-volume">
            <span>
              <strong>Volumen</strong>
              <output id="audio-volume-value">
                ${Math.round((audio.volume ?? 0.5) * 100)}%
              </output>
            </span>

            <input type="range"
              id="audio-music-volume"
              min="0"
              max="1"
              step="0.05"
              value="${audio.volume ?? 0.5}">
          </label>

        </div>

        <div class="audio-personal-upload">
          <label for="audio-personal-file">
            <span class="audio-upload-icon">＋</span>
            <strong>Seleccionar archivos de audio</strong>
            <small>MP3, WAV, OGG, M4A, AAC y WEBM.</small>
          </label>

          <input type="file"
            id="audio-personal-file"
            accept=".mp3,.wav,.ogg,.m4a,.aac,.webm,audio/*"
            multiple>
        </div>

        <div class="audio-personal-counter">
          <strong>Mi colección personal</strong>
          <span>${this.personalTracks.length}/10 canciones</span>
        </div>

        <div class="audio-personal-list">

          ${
            this.personalTracks.length
              ? this.personalTracks.map((track) => `
                <article class="audio-effect-card">

                  <div class="audio-effect-info">
                    <strong>${this.escapeHTML(track.name)}</strong>
                    <small>
                      ${track.id === selectedId
                        ? "Canción seleccionada"
                        : "Audio personal"}
                    </small>
                  </div>

                  <div class="audio-track-actions">

                    <button type="button"
                      data-audio-action="preview-personal"
                      data-audio-id="${this.escapeHTML(track.id)}">
                      ▶ Escuchar
                    </button>

                    <button type="button"
                      data-audio-action="select-personal"
                      data-audio-id="${this.escapeHTML(track.id)}"
                      class="${track.id === selectedId ? "selected" : ""}">
                      ${track.id === selectedId ? "Seleccionada" : "Elegir"}
                    </button>

                    <button type="button"
                      class="audio-delete-button"
                      data-audio-action="delete-personal"
                      data-audio-id="${this.escapeHTML(track.id)}"
                      aria-label="Eliminar canción">
                      🗑
                    </button>

                  </div>
                </article>
              `).join("")
              : `
                <p class="audio-empty-message">
                  Todavía no has añadido canciones personales.
                </p>
              `
          }

        </div>

        <p class="audio-picker-note">
          Puedes almacenar hasta 10 canciones en este dispositivo.
        </p>

      </section>
    `;
  }

  renderEffects(selectedEffectId) {
    return `
      <section class="audio-picker-section">

        <div class="audio-picker-section-heading">
          <div>
            <h3>Efectos de sonido</h3>
            <p>Selecciona los sonidos para las notificaciones.</p>
          </div>
        </div>

        <div class="audio-effect-list">

          ${this.effects.map((effect) => `
            <article class="audio-effect-card">

              <div class="audio-effect-info">
                <strong>${this.escapeHTML(effect.name)}</strong>

                <small>
                  ${effect.id === selectedEffectId
                    ? "Efecto seleccionado"
                    : "Efecto disponible"}
                </small>
              </div>

              <div class="audio-track-actions">

                <button type="button"
                  data-audio-action="preview-effect"
                  data-audio-id="${this.escapeHTML(effect.id)}">
                  ▶ Escuchar
                </button>

                <button type="button"
                  data-audio-action="select-effect"
                  data-audio-id="${this.escapeHTML(effect.id)}"
                  class="${effect.id === selectedEffectId ? "selected" : ""}">
                  ${effect.id === selectedEffectId
                    ? "Seleccionado"
                    : "Elegir"}
                </button>

              </div>
            </article>
          `).join("")}

        </div>

        <p class="audio-picker-note">
          Las preescuchas de efectos duran como máximo 4 segundos.
        </p>

      </section>
    `;
  }

  close() {
    document.getElementById("audio-picker-overlay")?.remove();
  }

  escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[character]);
  }
}
