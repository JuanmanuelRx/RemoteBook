
export default class BookSearchView {
  constructor() {
    this.app = document.getElementById("app");
  }

  render(results = [], message = "") {
    this.app.innerHTML = `
      <section class="book-api-search">
        <header class="book-api-header">
          <button type="button" id="back-add-book">
            ← Volver a Añadir libro
          </button>
          <h1>RemoteBook</h1>
        </header>

        <main class="book-api-content">
          <h2>Buscar libros en Google Books</h2>
          <p>Busca por título, autor o ISBN.</p>

          <form id="book-search-form" class="book-search-form">
            <label for="book-search-query">Título, autor o ISBN</label>

            <div class="book-search-controls">
              <input
                type="search"
                id="book-search-query"
                placeholder="Ej. Los miserables"
                required
              >
              <button type="submit" id="book-search-submit">
                Buscar
              </button>
            </div>
          </form>

          <p id="book-search-message" aria-live="polite">
            ${this.escapeHTML(message)}
          </p>

          <div id="book-search-results" class="book-search-results">
            ${results.map((volume) => this.renderResult(volume)).join("")}
          </div>
        </main>
      </section>
    `;
  }

  renderResult(volume) {
    const info = volume.volumeInfo || {};
    const title = info.title || "Título no disponible";
    const authors = Array.isArray(info.authors)
      ? info.authors.join(", ")
      : "Autor no especificado";

    const cover =
      info.imageLinks?.thumbnail ||
      "assets/images/remotebook-icono.png";

    return `
      <article class="book-api-result">
        <img
          src="${this.escapeHTML(
            cover.replace(/^http:\/\//i, "https://")
          )}"
          alt="Portada de ${this.escapeHTML(title)}"
          loading="lazy"
        >

        <div class="book-api-result-info">
          <h3>${this.escapeHTML(title)}</h3>
          <p>${this.escapeHTML(authors)}</p>

          <button
            type="button"
            class="select-api-book"
            data-volume-id="${this.escapeHTML(volume.id)}"
          >
            Importar al catálogo
          </button>
        </div>
      </article>
    `;
  }

  showMessage(message) {
    const element = document.getElementById("book-search-message");
    if (element) element.textContent = message;
  }

  showResults(results) {
    const container = document.getElementById("book-search-results");
    if (!container) return;

    container.innerHTML = results.length
      ? results.map((volume) => this.renderResult(volume)).join("")
      : "<p>No se han encontrado libros.</p>";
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
