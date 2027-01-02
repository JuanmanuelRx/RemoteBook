import { initialGenres } from "../data/catalog.js";

export default class AddBookView {
  constructor() {
    this.app = document.getElementById("app");
    this.genres = initialGenres;
  }
  render() {
    this.app.innerHTML = `
    <div class="add-book-screen">
      <header class="add-book-header">
        <button id="back-home" class="back-button">
          ← Volver
        </button>
        <h1>RemoteBook</h1>
      </header>
      <main class="add-book-content">
        <section class="add-book-heading">
          <h2>Añadir un libro</h2>
          <p>Introduce los datos del libroque quieres añadir a tu biblioteca.</p>
        </section>
        <section class="book-api-access">
          <h3>Importar desde Google Books</h3>
          <p>Busca un libro y recupera automáticamente sus datos y portada.</p>
          <button type="button" id="open-book-api-search">
            Buscar en Google Books
          </button>
        </section>
        <form id="add-book-form">
          <section class="form-section">
            <h3>Información principal</h3>
            <div class="form-group">
              <label for="book-title">Título del libro *</label>
              <input
                type="text"
                id="book-title"
                required
                placeholder="Introduce el título">
            </div>
            <div class="form-group">
              <label for="book-author">Autor *</label>
              <input
                type="text"
                id="book-author"
                required
                placeholder="Nombre del autor">
            </div>
<div class="form-group">
              <label for="book-description">Descripción</label>
              <textarea
                id="book-description"
                rows="4"
                placeholder="Describe el contenido..."
              ></textarea>
            </div>
            <div class="form-group">
              <label for="book-image">Ruta de la portada</label>
              <input
                type="text"
                id="book-image"
                placeholder="assets/images/books/portada.jpg">
              <small>Introduce la ruta de una imagenque esté dentro del proyecto.</small>
            </div>
          </section>
          <section class="form-section">
            <h3>Datos adicionales</h3>
            <div class="form-group">
              <label for="book-publisher">Editorial</label>
              <input type="text" id="book-publisher">
            </div>
            <div class="form-group">
              <label for="book-date">Fecha de publicación</label>
              <input type="date" id="book-date">
            </div>

            <div class="form-group">
              <label>Géneros literarios</label>
              <p class="genre-help">Puedes seleccionar uno o varios géneros.</p>
              <div class="genre-checkbox-list">
                ${this.genres.map(genre => `
                <label>
                  <input type="checkbox" name="book-genres" value="${this.escapeHTML(genre)}">
                  ${this.escapeHTML(genre)}
                </label>
                `).join("")}
              </div>
            </div>

            <div class="form-group">
              <label for="book-pages">Número de páginas</label>
              <input
                type="number"
                id="book-pages"
                min="1"
                placeholder="Ej. 250">
            </div>
            <div class="form-group">
              <label for="book-language">Idioma</label>
              <input
                type="text"
                id="book-language"
                placeholder="Ej. Español">
            </div>
            <div class="form-group">
              <label for="book-isbn">ISBN</label>
              <input type="text" id="book-isbn">
            </div>
          </section>
          <div class="form-actions">
            <button type="submit" class="save-book-button">
              Guardar libro
            </button>
            <button type="button" id="cancel-add-book" class="cancel-book-button">
              Cancelar
            </button>
          </div>
          <p id="form-message" class="form-message" aria-live="polite"></p>
        </form>
      </main>
    </div>`;
  }
  escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[character]);
  }
}
