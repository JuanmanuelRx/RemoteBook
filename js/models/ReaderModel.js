export default class ReaderModel {
  static getReadingSource(book) {
    if (!book) {
      return {
        type: "unavailable",
        message: "No se ha encontrado el libro.",
      };
    }

    if (book.pdfAvailable && book.pdfUrl) {
      return {
        type: "pdf",
        url: book.pdfUrl,
      };
    }

    const canPreview =
      book.source === "google-books" &&
      book.externalId &&
      book.embeddable &&
      ["PARTIAL", "ALL_PAGES"].includes(book.viewability);

    if (canPreview) {
      return {
        type: "google-books",
        url:
          `https://books.google.com/books?id=${encodeURIComponent(book.externalId)}` +
          "&printsec=frontcover&output=embed",
      };
    }

    return {
      type: "unavailable",
      message: "Este libro no dispone de una lectura integrada actualmente.",
      externalUrl: book.previewLink || book.infoLink || null,
    };
  }
}
