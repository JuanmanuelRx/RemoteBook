export default class LibraryView {
  constructor() {
    this.app = document.getElementById("app");
  }

  render(book, isInCollection = false, collectionCount = 0) {
    const genres = Array.isArray(book.genres)
      ? book.genres
      : book.genre
        ? [book.genre]
        : [];
    const value = (field, fallback = "No especificado") =>
      this.escapeHTML(book[field] || fallback);
    const collectionFull = collectionCount >= 10;
    const collectionAction = isInCollection
      ? `<button type="button" id="toggle-collection" class="collection-action remove">Quitar de mi biblioteca</button>`
      : `<button type="button" id="toggle-collection" class="collection-action" ${collectionFull ? "disabled" : ""}>Añadir a mi biblioteca</button>`;
    const readerAction = 
    book.source === "google-books" && 
    (book.pdfAvailable || book.webReaderLink || book.previewLink)
      ? `
        <button
          type="button"
          id="open-integrated-reader"
          class="reader-action-button"
        >
          Leer libro
        </button>
      ` : "";

    this.app.innerHTML = `
      <div class="library-detail-screen">
        <header class="detail-header">
          <button type="button" id="back-home" class="back-button">← Volver</button>
          <h1>RemoteBook</h1>
        </header>

        <main class="book-detail-content">
          <section class="book-detail-top">
            <div class="detail-cover">
              <img src="${value("image", "assets/images/remotebook-icono.png")}" alt="Portada de ${value("title")}">
            </div>
            <div class="detail-main-info">
              <h2>${value("title")}</h2>
              <p class="detail-author">${value("author")}</p>
              <p class="genre-instruction">Pulsa un género para buscar libros relacionados</p>
              <div class="detail-genre-tags">
                ${genres.length ? genres.map((genre) => `<button type="button" class="detail-genre-tag genre-link" data-genre="${this.escapeHTML(genre)}">${this.escapeHTML(genre)}</button>`).join("") : '<span class="detail-genre-tag">Sin género asignado</span>'}
              </div>
              <div class="collection-action-area">
                ${collectionAction}
                ${readerAction}
                <p class="collection-counter">${collectionCount}/10 libros guardados en tu colección</p>
                ${collectionFull && !isInCollection ? 
                '<p class="collection-limit-message">Has alcanzado el límite de 10 libros. Quita uno de tu colección para añadir otro.</p>' : ""}
              </div>
            </div>
          </section>

          <section class="book-description-section">
            <h2>Sinopsis</h2>
            <p>${value("description", "No hay una descripción disponible.")}</p>
          </section>

          <section class="book-data-section">
            <h2>Información general</h2>
            <div class="book-data-list">
              ${this.dataRow("Autor", value("author"))}
              ${this.dataRow("Editorial", value("publisher"))}
              ${this.dataRow("Fecha de publicación", value("publicationDate", "No especificada"))}
              ${this.dataRow("Número de páginas", value("pages"))}
              ${this.dataRow("Idioma", value("language"))}
              ${this.dataRow("ISBN", value("isbn"))}
            </div>
          </section>

          <section class="book-status-section">
            <h2>Mi colección</h2>
            <div class="book-data-list">
              ${this.dataRow("Estado", isInCollection ? "En mi biblioteca" : "En el catálogo")}
              ${this.dataRow("Formato", value("format"))}
            </div>
          </section>
        </main>

        <footer class="detail-footer">
          <button type="button" id="back-home-footer" class="return-button">← Volver al catálogo</button>
        </footer>
      </div>`;
  }

  dataRow(label, content) {
    return `<div class="book-data-item"><span>${label}</span><strong>${content}</strong></div>`;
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
