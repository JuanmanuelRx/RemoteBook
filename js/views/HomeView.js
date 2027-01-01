export default class HomeView {
  constructor() {
    this.app = document.getElementById("app");
    this.extraGenres = [
      "Aventura", "Autobiografía", "Ciencia ficción", "Clásicos",
      "Crecimiento personal", "Distopía", "Drama", "Ensayo",
      "Fantasía", "Filosofía", "Misterio", "Novela histórica",
      "Novela negra", "Novela posapocalíptica", "Psicología",
      "Romance", "Suspense", "Terror", "Thriller",
    ];
  }

  getBookGenres(book) {
    return Array.isArray(book.genres)
      ? book.genres
      : book.genre
        ? [book.genre]
        : [];
  }

  render(
    books,
    selectedGenres = [],
    showAllGenres = false,
    searchMode = "OR",
    collectionIds = [],
    order = "title-asc",
    profilePhoto = "assets/images/default-avatar.png"
  ) {
    // Primero se muestran los géneros que realmente existen en el catálogo.
    const catalogGenres = [...new Set(
      books.flatMap((book) => this.getBookGenres(book))
    )].sort((a, b) => a.localeCompare(b, "es", { sensitivity: "base" }));

    // Los géneros adicionales aparecen después, como opciones complementarias.
    const additionalGenres = this.extraGenres
      .filter((genre) => !catalogGenres.some(
        (catalogGenre) => catalogGenre.localeCompare(genre, "es", { sensitivity: "base" }) === 0
      ))
      .sort((a, b) => a.localeCompare(b, "es", { sensitivity: "base" }));

    const allGenres = [...catalogGenres, ...additionalGenres];
    const visibleGenres = showAllGenres ? allGenres : allGenres.slice(0, 8);

    const visibleBooks = books.filter((book) => {
      if (selectedGenres.length === 0) return true;
      const bookGenres = this.getBookGenres(book);
      return searchMode === "AND"
        ? selectedGenres.every((genre) => bookGenres.includes(genre))
        : selectedGenres.some((genre) => bookGenres.includes(genre));
    });

    visibleBooks.sort((a, b) => {
      if (order === "title-desc") return b.title.localeCompare(a.title, "es", { sensitivity: "base" });
      if (order === "recent") return Number(b.id) - Number(a.id);
      return a.title.localeCompare(b.title, "es", { sensitivity: "base" });
    });

    this.app.innerHTML = `
      <div class="home-screen">
        <header class="home-header">
          <div class="brand">
            <img src="assets/images/remotebook-icono.png" alt="Logo RemoteBook" class="header-logo">
            <h1>RemoteBook</h1>
          </div>
          <button 
            class="profile-button" 
            type="button" 
            id="profile-button" 
            aria-label="Abrir perfil" 
            title="Perfil"
          >
            <img
              id="home-profile-image"
              src="${this.escapeHTML(profilePhoto)}"
              alt="Fotografía de perfil"
              onerror="this.onerror=null; this.src='assets/images/default-avatar.png';"
            >
          </button>
        </header>

        <main class="home-content">
          <section class="welcome-section">
            <h2>Explorar catálogo</h2>
            <p>Busca libros y añádelos a tu colección personal.</p>
          </section>

          <div class="search-section">
            <input type="search" id="search-book" placeholder="Buscar por título o autor..." aria-label="Buscar libros">
          </div>

          <section class="genre-section">
            <div class="genre-heading">
              <div><h2>Explorar por género</h2><p>Selecciona uno o varios géneros</p></div>
              <button id="toggle-genres" class="toggle-genres-button" type="button">
                ${showAllGenres ? "Ver menos ↑" : "Ver todo ↓"}
              </button>
            </div>

            <div class="genre-list ${showAllGenres ? "expanded" : ""}">
              <button class="genre-button ${selectedGenres.length === 0 ? "active" : ""}"
                data-genre="Todos" type="button">Todos</button>
              ${visibleGenres.map((genre) => `
                <button class="genre-button ${selectedGenres.includes(genre) ? "active" : ""}"
                  data-genre="${this.escapeHTML(genre)}" type="button">${this.escapeHTML(genre)}</button>
              `).join("")}
            </div>

            <div class="genre-search-mode" role="group" aria-label="Tipo de coincidencia de géneros">
              <span>Tipo de coincidencia:</span>
              <button type="button" class="mode-button ${searchMode === "OR" ? "active" : ""}"
                data-mode="OR" aria-pressed="${searchMode === "OR"}">Generalizado</button>
              <button type="button" class="mode-button ${searchMode === "AND" ? "active" : ""}"
                data-mode="AND" aria-pressed="${searchMode === "AND"}">Específico</button>
            </div>
          </section>

          <section class="ranking-section">
            <div class="ranking-header">
              <h2>Libros disponibles</h2>
              <span class="book-count">${visibleBooks.length} resultados</span>
            </div>
            <div class="ranking-list">
              ${visibleBooks.length ? visibleBooks.map((book, index) => {
                const inCollection = collectionIds.includes(book.id);
                return `
                  <article class="ranking-item">
                    <span class="ranking-number">${index + 1}</span>
                    <button class="book-button" type="button" data-book-id="${this.escapeHTML(book.id)}">
                      <img src="${this.escapeHTML(book.image)}" alt="Portada de ${this.escapeHTML(book.title)}" class="ranking-cover">
                      <div class="ranking-information">
                        <h3>${this.escapeHTML(book.title)}</h3>
                        <p>${this.escapeHTML(book.author || "Autor no especificado")}</p>
                        <div class="book-genre-tags">
                          ${this.getBookGenres(book).map((genre) => `<span class="book-genre-tag">${this.escapeHTML(genre)}</span>`).join("")}
                        </div>
                        <span class="view-details">${inCollection ? "En mi biblioteca · Ver información →" : "Ver información →"}</span>
                      </div>
                    </button>
                  </article>`;
              }).join("") : `
                <div class="empty-books">
                  <p>No hay libros con ${selectedGenres.length ? "esa combinación de géneros" : "ese criterio de búsqueda"}.</p>
                </div>`}
            </div>
          </section>
        </main>

        <footer class="bottom-navigation" aria-label="Navegación principal">
          <button class="nav-item active" type="button" id="home-nav" aria-current="page">
            <span aria-hidden="true">⌂</span><small>Inicio</small>
          </button>
          <button class="nav-item" type="button" id="collection-nav">
            <span aria-hidden="true">▤</span><small>Mi biblioteca (${collectionIds.length}/10)</small>
          </button>
          <button class="nav-item" type="button" id="add-book">
            <span aria-hidden="true">＋</span><small>Añadir</small>
          </button>
          <button class="nav-item" type="button" id="settings-nav">
            <span aria-hidden="true">⚙</span><small>Configuración</small>
          </button>
        </footer>
      </div>`;
  }

  escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[character]);
  }
}
