const GOOGLE_BOOKS_API = "https://www.googleapis.com/books/v1/volumes";

export default class BookApiService {
  async searchBooks(query, maxResults = 20) {
    const term = String(query ?? "").trim();
    if (!term) {
      throw new Error("Introduce un título, autor o ISBN para buscar.");
    }
    const params = new URLSearchParams({
      q: term,
      maxResults: String(Math.min(Math.max(maxResults, 1), 40)),
      printType: "books",
      orderBy: "relevance",
    });
    try {
      const response = await fetch(`${GOOGLE_BOOKS_API}?${params}`);
      if (!response.ok) {
        throw new Error(`Google Books respondió con el estado ${response.status}.`);
      }
      const data = await response.json();
      return Array.isArray(data.items) ? data.items : [];
    } catch (error) {
      console.error("Error buscando libros en Google Books:", error);
      throw new Error(
        "No se ha podido conectar con Google Books. Comprueba tu conexión e inténtalo de nuevo."
      );
    }
  }

  async searchByISBN(isbn) {
    const cleanISBN = String(isbn ?? "").replace(/[-\s]/g, "");
    if (!cleanISBN) {
      throw new Error("Introduce un ISBN válido.");
    }
    return this.searchBooks(`isbn:${cleanISBN}`, 10);
  }

  async getBookById(volumeId) {
    if (!volumeId) {
      throw new Error("No se ha indicado el identificador del libro.");
    }
    const response = await fetch(
      `${GOOGLE_BOOKS_API}/${encodeURIComponent(volumeId)}`
    );
    if (!response.ok) {
      throw new Error("No se ha podido recuperar la ficha del libro.");
    }
    return response.json();
  }
}
