export default class SpotifyView {
  constructor() {
    this.app = document.getElementById("app");
    this.selectedGenre = "Todos";
    this.searchText = "";
  }

  render(playlists, genres) {
    this.playlists = playlists;
    this.genres = genres;

    const filtered = this.playlists.filter((playlist) => {
      const genreMatches =
        this.selectedGenre === "Todos" ||
        playlist.genre === this.selectedGenre;

      const search = this.searchText.toLocaleLowerCase("es");

      const searchMatches =
        !search ||
        playlist.station.toLocaleLowerCase("es").includes(search) ||
        playlist.genre.toLocaleLowerCase("es").includes(search);

      return genreMatches && searchMatches;
    });

    this.app.innerHTML = `
      <div class="spotify-screen">
        <header class="spotify-header">
          <button type="button" class="back-button" id="spotify-back">
            ← Configuración
          </button>

          <div class="spotify-heading">
            <span class="spotify-eyebrow">REMOTEBOOK MUSIC</span>
            <h1>Emisoras musicales</h1>
            <p>Descubre tus géneros y listas de Spotify favoritas.</p>
          </div>
        </header>

        <main class="spotify-content">
          <section class="spotify-intro">
            <div>
              <h2>Tu colección de emisoras</h2>
              <p>
                Explora las playlists seleccionadas para RemoteBook.
                La música se abre desde Spotify.
              </p>
            </div>

            <span class="spotify-counter">
              ${this.playlists.length} listas
            </span>
          </section>

          <label class="spotify-search">
            <span>Buscar emisora o género</span>
            <input
              type="search"
              id="spotify-search"
              placeholder="Ej. Rock, V-Rock, Jazz..."
              value="${this.escapeHTML(this.searchText)}"
            >
          </label>

          <div class="spotify-filter-list">
            ${["Todos", ...this.genres].map((genre) => `
              <button
                type="button"
                class="spotify-filter-button ${
                  this.selectedGenre === genre ? "active" : ""
                }"
                data-spotify-genre="${this.escapeHTML(genre)}"
              >
                ${this.escapeHTML(genre)}
              </button>
            `).join("")}
          </div>

          <section class="spotify-grid">
            ${
              filtered.length
                ? filtered.map((playlist) => `
                  <article
                    class="spotify-card"
                    data-spotify-card="${playlist.id}"
                  >
                    <div class="spotify-cover-wrapper">
                      <img
                        class="spotify-cover"
                        data-spotify-cover="${playlist.id}"
                        src="assets/images/remotebook-icono.png"
                        alt="Portada de ${this.escapeHTML(playlist.station)}"
                        loading="lazy"
                      >
                      <span class="spotify-cover-label">SPOTIFY</span>
                    </div>

                    <div class="spotify-card-content">
                      <span class="spotify-genre">
                        ${this.escapeHTML(playlist.genre)}
                      </span>

                      <h3>${this.escapeHTML(playlist.station)}</h3>

                      <p>${this.escapeHTML(playlist.description)}</p>

                      <a
                        class="spotify-open-button"
                        href="${this.escapeHTML(playlist.url)}"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Abrir en Spotify ↗
                      </a>
                    </div>
                  </article>
                `).join("")
                : `
                  <p class="spotify-empty">
                    No se han encontrado emisoras para esta búsqueda.
                  </p>
                `
            }
          </section>
        </main>

        <footer class="bottom-navigation spotify-bottom-navigation">
          <button class="nav-item" type="button" id="home-nav">
            <span>⌂</span><small>Inicio</small>
          </button>
          <button class="nav-item" type="button" id="collection-nav">
            <span>▤</span><small>Mi biblioteca</small>
          </button>
          <button class="nav-item" type="button" id="add-book">
            <span>＋</span><small>Añadir</small>
          </button>
          <button class="nav-item active" type="button" id="settings-nav">
            <span>⚙</span><small>Configuración</small>
          </button>
        </footer>
      </div>
    `;
  }

  async loadCovers(spotifyService) {
    const images = this.app.querySelectorAll("[data-spotify-cover]");

    await Promise.all(
      Array.from(images).map(async (image) => {
        const playlist = this.playlists.find(
          (item) => item.id === image.dataset.spotifyCover
        );

        if (!playlist) return;

        try {
          const artwork = await spotifyService.getPlaylistArtwork(
            playlist.url
          );

          if (artwork) {
            image.src = artwork;
          }
        } catch (error) {
          console.warn(
            `No se pudo cargar la portada de ${playlist.station}:`,
            error
          );
        }
      })
    );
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
