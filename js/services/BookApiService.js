import { GOOGLE_BOOKS_API_KEY } from "../config/apiKeys.local.js";
const GOOGLE_BOOKS_ENDPOINTS = [
  "https://www.googleapis.com/books/v1/volumes",
  "https://books.googleapis.com/books/v1/volumes",
];

export default class BookApiService {
  async request(url) {
    const response = await fetch(url);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const detail =
        data.error?.message ||
        `Google Books respondió con HTTP ${response.status}.`;

      throw new Error(detail);
    }
    return data;
  }

  async searchBooks(query, maxResults = 20) {
    const term = String(query ?? "").trim();
    if (!term) {
      throw new Error("Introduce un título, autor o ISBN para buscar.");
    }
    const params = new URLSearchParams({
      q: term,
      maxResults: String(
        Math.min(Math.max(Number(maxResults) || 20, 1), 40)
      ),
      printType: "books",
      orderBy: "relevance",
      country: "ES",
      key: GOOGLE_BOOKS_API_KEY,
    });
    let lastError;
    for (const endpoint of GOOGLE_BOOKS_ENDPOINTS) {
      try {
        const data = await this.request(
          `${endpoint}?${params.toString()}`
        );
        return Array.isArray(data.items) ? data.items : [];
      } catch (error) {
        lastError = error;
        console.error(
          `Error consultando ${endpoint}:`,
          error
        );
      }
    }
    throw new Error(
      `No se pudo completar la búsqueda en Google Books. ${lastError?.message || "Error desconocido."}`
    );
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
    const encodedId = encodeURIComponent(volumeId);
    let lastError;
    for (const endpoint of GOOGLE_BOOKS_ENDPOINTS) {
      try {
        return await this.request(`${endpoint}/${encodedId}`);
      } catch (error) {
        lastError = error;
        console.error("Error recuperando el libro:", error);
      }
    }
    throw new Error(
      `No se pudo recuperar el libro. ${lastError?.message || "Error desconocido."}`
    );
  }
}
