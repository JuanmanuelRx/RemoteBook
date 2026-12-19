
export default class AudioPickerView {
  constructor() {
    this.app = document.getElementById("app");
    this.activeTab = "music";
    this.selectedCategory = "Todos";
    this.searchText = "";
  }

  render({
    music = [],
    effects = [],
    personalTracks = [],
    settings = {},
  } = {}) {
    this.music = music;
    this.effects = effects;
    this.personalTracks = personalTracks;
    this.settings = settings;

    this.renderModal();
  }

  renderModal() {
    const audioSettings = this.settings.audio || {};
    const selectedMusicId = audioSettings.musicId || "";
    const selectedEffectId =
      audioSettings.soundEffectId || "";

    const categories = [
      "Todos",
      ...new Set(this.music.map((song) => song.category)),
    ];

    const filteredMusic = this.music.filter((song) => {
      const matchesCategory =
        this.selectedCategory === "Todos" ||
        song.category === this.selectedCategory;

      const search = this.searchText.toLocaleLowerCase("es");

      const matchesSearch =
        !search ||
        song.name.toLocaleLowerCase("es").includes(search) ||
        song.category.toLocaleLowerCase("es").includes(search);

      return matchesCategory && matchesSearch;
    });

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
            <span class="audio-picker-eyebrow">REMOTebook AUDIO</span>
            <h2 id="audio-picker-title">Colección de audio</h2>
            <p>Personaliza el sonido de tu experiencia.</p>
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
            class="audio-picker-tab ${this.activeTab === "music" ? "active" : ""}"
            data-audio-tab="music">
            🎵 Música
          </button>

          <button type="button"
            class="audio-picker-tab ${this.activeTab === "effects" ? "active" : ""}"
            data-audio-tab="effects">
            🔊 Efectos
          </button>

          <button type="button"
            class="audio-picker-tab ${this.activeTab === "personal" ? "active" : ""}"
            data-audio-tab="personal">
            📁 Mi música
          </button>
        </div>

        <main class="audio-picker-content">
          ${this.renderActiveTab(
            filteredMusic,
            categories,
            selectedMusicId,
            selectedEffectId,
          )}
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

  renderActiveTab(
    filteredMusic,
    categories,
    selectedMusicId,
    selectedEffectId,
  ) {
    switch (this.activeTab) {
      case "effects":
        return this.renderEffects(selectedEffectId);

      case "personal":
        return this.renderPersonalMusic();

      default:
        return this.renderMusic(
          filteredMusic,
          categories,
          selectedMusicId,
        );
    }
  }

  renderMusic(filteredMusic, categories, selectedMusicId) {
    const audioSettings = this.settings.audio || {};

    return `
      <section class="audio-picker-section">

        <div class="audio-picker-section-heading">
          <div>
            <h3>Música de fondo</h3>
            <p>Selecciona una canción para acompañar RemoteBook.</p>
          </div>
        </div>

        <div class="audio-picker-options">

          <label class="audio-picker-option">
            <span>
              <strong>Activar música de fondo</strong>
              <small>Reproducir música mientras utilizas la aplicación.</small>
            </span>
            <input type="checkbox"
              id="audio-music-enabled"
              ${audioSettings.musicEnabled ? "checked" : ""}>
          </label>

          <label class="audio-picker-option">
            <span>
              <strong>Reproducción en bucle</strong>
              <small>Volver a reproducir la canción al terminar.</small>
            </span>
            <input type="checkbox"
              id="audio-music-loop"
              ${audioSettings.loop !== false ? "checked" : ""}>
          </label>

          <label class="audio-picker-volume">
            <span>
              <strong>Volumen de música</strong>
              <output id="audio-volume-value">
                ${Math.round((audioSettings.volume ?? 0.5) * 100)}%
              </output>
            </span>

            <input type="range"
              id="audio-music-volume"
              min="0"
              max="1"
              step="0.05"
              value="${audioSettings.volume ?? 0.5}">
          </label>

        </div>

        <div class="audio-picker-search">
          <input type="search"
            id="audio-music-search"
            placeholder="Buscar canción o género..."
            value="${this.escapeHTML(this.searchText)}">
        </div>

        <div class="audio-category-list">
          ${categories.map((category) => `
            <button type="button"
              class="audio-category-button ${this.selectedCategory === category ? "active" : ""}"
              data-audio-category="${this.escapeHTML(category)}">
              ${this.escapeHTML(category)}
            </button>
          `).join("")}
        </div>

        <div class="audio-track-list">

          ${filteredMusic.length
            ? filteredMusic.map((song) => `
              <article class="audio-track-card">

                <img
                  src="${this.escapeHTML(song.front)}"
                  alt="Portada de ${this.escapeHTML(song.name)}"
                  loading="lazy"
                  onerror="this.style.visibility='hidden'">

                <div class="audio-track-info">
                  <strong>${this.escapeHTML(song.name)}</strong>
                  <small>${this.escapeHTML(song.category)}</small>

                  ${song.id === selectedMusicId
                    ? '<span class="audio-selected-label">Canción seleccionada</span>'
                    : ""}
                </div>

                <div class="audio-track-actions">

                  <button type="button"
                    data-audio-action="preview-music"
                    data-audio-id="${this.escapeHTML(song.id)}"
                    aria-label="Preescuchar canción">
                    ▶
                  </button>

                  <button type="button"
                    data-audio-action="select-music"
                    data-audio-id="${this.escapeHTML(song.id)}"
                    class="${song.id === selectedMusicId ? "selected" : ""}">
                    ${song.id === selectedMusicId ? "Seleccionada" : "Elegir"}
                  </button>

                </div>
              </article>
            `).join("")
            : '<p class="audio-empty-message">No se han encontrado canciones.</p>'
          }

        </div>
      </section>
    `;
  }

  renderEffects(selectedEffectId) {
    return `
      <section class="audio-picker-section">

        <div class="audio-picker-section-heading">
          <div>
            <h3>Efectos de sonido</h3>
            <p>Preescucha los efectos antes de seleccionarlos.</p>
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
                  ${effect.id === selectedEffectId ? "Seleccionado" : "Elegir"}
                </button>

              </div>
            </article>
          `).join("")}

        </div>

        <p class="audio-picker-note">
          Las preescuchas de efectos tendrán una duración máxima de 4 segundos.
        </p>

      </section>
    `;
  }

  renderPersonalMusic() {
    return `
      <section class="audio-picker-section">

        <div class="audio-picker-section-heading">
          <div>
            <h3>Mi música personal</h3>
            <p>Importa tus propias canciones desde tu dispositivo.</p>
          </div>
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

          ${this.personalTracks.length
            ? this.personalTracks.map((track) => `
              <article class="audio-effect-card">

                <div class="audio-effect-info">
                  <strong>${this.escapeHTML(track.name)}</strong>
                  <small>Audio personal</small>
                </div>

                <div class="audio-track-actions">

                  <button type="button"
                    data-audio-action="preview-personal"
                    data-audio-id="${this.escapeHTML(track.id)}">
                    ▶ Escuchar
                  </button>

                  <button type="button"
                    data-audio-action="select-personal"
                    data-audio-id="${this.escapeHTML(track.id)}">
                    Elegir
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
            : '<p class="audio-empty-message">Todavía no has añadido canciones personales.</p>'
          }

        </div>

        <p class="audio-picker-note">
          Puedes guardar hasta 10 canciones personales en este dispositivo.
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
