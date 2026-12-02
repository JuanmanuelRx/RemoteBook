export default class CollectionView {
  constructor() {
    this.app = document.getElementById("app");
  }

  render(books, order = "title-asc") {
    const sortedBooks = [...books].sort((a, b) => {
      if (order === "title-desc") return b.title.localeCompare(a.title, "es", { sensitivity: "base" });
      if (order === "recent") return Number(b.id) - Number(a.id);
      return a.title.localeCompare(b.title, "es", { sensitivity: "base" });
    });

    this.app.innerHTML = `
      <div class="home-screen collection-screen">
        <header class="home-header">
          <div class="brand">
            <img src="assets/images/remotebook-icono.png" alt="Logo RemoteBook" class="header-logo">
            <h1>RemoteBook</h1>
          </div>
          <button class="profile-button settings-shortcut" type="button" id="settings-button" aria-label="Configuración">⚙</button>
        </header>
        <main class="home-content">
          <section class="welcome-section">
            <h2>Mi biblioteca personal</h2>
            <p>Tu colección de libros. Puedes guardar hasta 10 títulos.</p>
            <div class="collection-capacity">
              <strong>${sortedBooks.length}/10 libros</strong>
              <div class="capacity-track"><span style="width:${sortedBooks.length * 10}%"></span></div>
            </div>
          </section>
          <section class="ranking-section">
            <div class="ranking-header">
              <h2>Mi colección</h2>
              <span class="book-count">${sortedBooks.length} de 10</span>
            </div>
            <div class="ranking-list">
              ${sortedBooks.length ? sortedBooks.map((book, index) => `
                <article class="ranking-item">
                  <span class="ranking-number">${index + 1}</span>
                  <button class="book-button" type="button" data-book-id="${book.id}">
                    <img src="${this.escapeHTML(book.image)}" alt="Portada de ${this.escapeHTML(book.title)}" class="ranking-cover">
                    <div class="ranking-information">
                      <h3>${this.escapeHTML(book.title)}</h3>
                      <p>${this.escapeHTML(book.author || "Autor no especificado")}</p>
                      <div class="book-genre-tags">
                        ${(book.genres || []).map((genre) => `<span class="book-genre-tag">${this.escapeHTML(genre)}</span>`).join("")}
                      </div>
                      <span class="view-details">Ver información →</span>
                    </div>
                  </button>
                </article>`).join("") : `
                <div class="empty-books collection-empty">
                  <h3>Tu biblioteca está vacía</h3>
                  <p>Explora el catálogo, abre la ficha de un libro y pulsa «Añadir a mi biblioteca» para guardarlo aquí.</p>
                  <button type="button" id="go-catalog" class="return-button">Explorar catálogo</button>
                </div>`}
            </div>
          </section>
        </main>
        <footer class="bottom-navigation">
          <button class="nav-item" type="button" id="home-nav"><span>⌂</span><small>Inicio</small></button>
          <button class="nav-item active" type="button" id="collection-nav"><span>▤</span><small>Mi biblioteca (${sortedBooks.length}/10)</small></button>
          <button class="nav-item" type="button" id="add-book"><span>＋</span><small>Añadir</small></button>
          <button class="nav-item" type="button" id="settings-nav"><span>⚙</span><small>Configuración</small></button>
        </footer>
      </div>`;
  }

  escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[character]);
  }
}
