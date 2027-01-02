export default class BookModel {
  static fromGoogleBooks(volume, internalId = Date.now()) {
    const info = volume?.volumeInfo ?? {};
    const access = volume?.accessInfo ?? {};
    const imageLinks = info.imageLinks ?? {};
    const identifiers = info.industryIdentifiers ?? [];
    const isbn13 = identifiers.find((item) => item.type === "ISBN_13")?.identifier;
    const isbn10 = identifiers.find((item) => item.type === "ISBN_10")?.identifier;
    const cover = (
      imageLinks.extraLarge ||
      imageLinks.large ||
      imageLinks.medium ||
      imageLinks.thumbnail ||
      imageLinks.smallThumbnail ||
      "assets/images/remotebook-icono.png"
    ).replace(/^http:\/\//i, "https://");

    const pdfAvailable = Boolean(access.pdf?.isAvailable);
    const epubAvailable = Boolean(access.epub?.isAvailable);

    return {
      // Identificador numérico utilizado internamente por RemoteBook.
      id: internalId,

      // Identificador original de Google Books.
      externalId: volume.id ?? null,
      source: "google-books",

      title: info.title || "Título no disponible",
      author: Array.isArray(info.authors)
        ? info.authors.join(", ")
        : "Autor no especificado",

      description: info.description || "No hay una descripción disponible.",
      image: cover,

      publisher: info.publisher || "No especificada",
      publicationDate: info.publishedDate || "No especificada",

      genres: Array.isArray(info.categories)
        ? info.categories
        : [],

      pages: info.pageCount
        ? `${info.pageCount} páginas`
        : "No especificado",

      language: info.language || "No especificado",
      isbn: isbn13 || isbn10 || "No especificado",

      status: "En el catálogo",
      format: [
        "Físico",
        ...(epubAvailable ? ["ePub disponible"] : []),
        ...(pdfAvailable ? ["PDF disponible"] : []),
      ].join(" / "),

      // Información para el lector integrado.
      previewLink: info.previewLink || null,
      infoLink: info.infoLink || null,
      webReaderLink: access.webReaderLink || null,

      pdfAvailable,
      pdfUrl: pdfAvailable ? access.pdf?.downloadLink || null : null,

      epubAvailable,
      epubUrl: epubAvailable ? access.epub?.downloadLink || null : null,

      publicDomain: Boolean(access.publicDomain),
      viewability: access.viewability || "UNKNOWN",
      embeddable: Boolean(access.embeddable),
    };
  }

  static isGoogleBook(book) {
    return book?.source === "google-books" && Boolean(book.externalId);
  }
}
