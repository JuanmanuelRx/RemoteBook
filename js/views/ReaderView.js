import ReaderModel from "../models/ReaderModel.js";
export default class ReaderView {
  constructor() {
    this.app = document.getElementById("app");
  }

  render(book) {
    const reading = ReaderModel.getReadingSource(book);

    let content = "";

    if (reading.type === "pdf") {
      content = `
        <iframe
          class="integrated-reader-frame"
          src="${this.escapeHTML(reading.url)}"
          title="Lectura de ${this.escapeHTML(book.title)}"
          allow="fullscreen"
        ></iframe>
      `;
    } else if (reading.type === "google-books") {
      content = `
        <iframe
          class="integrated-reader-frame"
          src="${this.escapeHTML(reading.url)}"
          title="Vista previa de ${this.escapeHTML(book.title)}"
          allow="fullscreen"
        ></iframe>
      `;
    } else {
      content = `
        <div class="reader-unavailable">
          <p>${this.escapeHTML(reading.message)}</p>

          ${
            reading.externalUrl
              ? `<a
                  href="${this.escapeHTML(reading.externalUrl)}"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Consultar en Google Books
                </a>`
              : ""
          }
        </div>
      `;
    }

    this.app.innerHTML = `
      <section class="reader-screen">
        <header class="reader-header">
          <button type="button" id="reader-back">
            ← Volver a la ficha
          </button>

          <div class="reader-book-heading">
            <h1>${this.escapeHTML(book.title)}</h1>
            <p>${this.escapeHTML(book.author)}</p>
          </div>
        </header>

        <main class="reader-content">
          ${content}
        </main>
      </section>
    `;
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
