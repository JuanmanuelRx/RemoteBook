
export default class AudioStorage {
  constructor() {
    this.databaseName = "RemoteBookAudioDB";
    this.databaseVersion = 1;
    this.storeName = "personalMusic";
    this.maxTracks = 10;
    this.databasePromise = null;
  }

  // Abre la base de datos o la crea si todavía no existe.
  openDatabase() {
    if (!("indexedDB" in window)) {
      return Promise.reject(
        new Error("Este navegador no es compatible con IndexedDB."),
      );
    }

    if (this.databasePromise) {
      return this.databasePromise;
    }

    this.databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(
        this.databaseName,
        this.databaseVersion,
      );

      request.onupgradeneeded = (event) => {
        const database = event.target.result;

        if (!database.objectStoreNames.contains(this.storeName)) {
          const store = database.createObjectStore(this.storeName, {
            keyPath: "id",
          });

          store.createIndex("name", "name", { unique: false });
          store.createIndex("createdAt", "createdAt", { unique: false });
        }
      };

      request.onsuccess = () => {
        const database = request.result;

        database.onversionchange = () => {
          database.close();
          this.databasePromise = null;
        };

        resolve(database);
      };

      request.onerror = () => {
        this.databasePromise = null;
        reject(
          request.error ||
            new Error("No se pudo abrir la base de datos de audio."),
        );
      };

      request.onblocked = () => {
        console.warn(
          "La base de datos está bloqueada por otra pestaña de RemoteBook.",
        );
      };
    });

    return this.databasePromise;
  }

  // Comprueba que el archivo parece ser un audio compatible.
  isValidAudio(file) {
    if (!(file instanceof Blob)) return false;

    const allowedTypes = [
      "audio/mpeg",
      "audio/mp3",
      "audio/wav",
      "audio/x-wav",
      "audio/ogg",
      "audio/mp4",
      "audio/aac",
      "audio/webm",
    ];

    const allowedExtensions = [
      ".mp3",
      ".wav",
      ".ogg",
      ".m4a",
      ".aac",
      ".webm",
    ];

    const fileName = file.name?.toLowerCase() || "";
    const validType = allowedTypes.includes(file.type?.toLowerCase());
    const validExtension = allowedExtensions.some((extension) =>
      fileName.endsWith(extension),
    );

    return validType || validExtension;
  }

  // Guarda un archivo personal. Máximo 10 archivos por dispositivo.
  async addTrack(file) {
    if (!this.isValidAudio(file)) {
      throw new Error("El archivo seleccionado no es un audio compatible.");
    }

    if (file.size === 0) {
      throw new Error("El archivo de audio está vacío.");
    }

    const database = await this.openDatabase();

    return new Promise((resolve, reject) => {
      const transaction = database.transaction(
        this.storeName,
        "readwrite",
      );

      const store = transaction.objectStore(this.storeName);
      let newTrack = null;
      let validationError = null;

      const countRequest = store.count();

      countRequest.onsuccess = () => {
        if (countRequest.result >= this.maxTracks) {
          validationError = new Error(
            `Has alcanzado el límite de ${this.maxTracks} canciones personales.`,
          );
          transaction.abort();
          return;
        }

        newTrack = {
          id:
            globalThis.crypto?.randomUUID?.() ||
            `personal-${Date.now()}-${Math.random().toString(16).slice(2)}`,
          name: file.name,
          type: file.type || "audio/mpeg",
          size: file.size,
          blob: file,
          createdAt: new Date().toISOString(),
        };

        store.add(newTrack);
      };

      transaction.oncomplete = () => {
        resolve({
          id: newTrack.id,
          name: newTrack.name,
          type: newTrack.type,
          size: newTrack.size,
          createdAt: newTrack.createdAt,
        });
      };

      transaction.onerror = () => {
        reject(
          validationError ||
            transaction.error ||
            new Error("No se pudo guardar el audio."),
        );
      };

      transaction.onabort = () => {
        reject(
          validationError ||
            transaction.error ||
            new Error("Se canceló el almacenamiento del audio."),
        );
      };
    });
  }

  // Recupera la lista de audios sin devolver los Blob completos.
  async getAllTracks() {
    const database = await this.openDatabase();

    return new Promise((resolve, reject) => {
      const transaction = database.transaction(
        this.storeName,
        "readonly",
      );

      const request = transaction
        .objectStore(this.storeName)
        .getAll();

      request.onsuccess = () => {
        const tracks = request.result.map((track) => ({
          id: track.id,
          name: track.name,
          type: track.type,
          size: track.size,
          createdAt: track.createdAt,
        }));

        resolve(tracks);
      };

      request.onerror = () => {
        reject(request.error || new Error("No se pudieron leer los audios."));
      };
    });
  }

  // Recupera un audio completo, incluido su Blob.
  async getTrackById(id) {
    const database = await this.openDatabase();

    return new Promise((resolve, reject) => {
      const transaction = database.transaction(
        this.storeName,
        "readonly",
      );

      const request = transaction.objectStore(this.storeName).get(id);

      request.onsuccess = () => {
        resolve(request.result || null);
      };

      request.onerror = () => {
        reject(request.error || new Error("No se pudo recuperar el audio."));
      };
    });
  }

  // Elimina un audio personal por su identificador.
  async deleteTrack(id) {
    const database = await this.openDatabase();

    return new Promise((resolve, reject) => {
      const transaction = database.transaction(
        this.storeName,
        "readwrite",
      );

      transaction.objectStore(this.storeName).delete(id);

      transaction.oncomplete = () => resolve(true);

      transaction.onerror = () => {
        reject(transaction.error || new Error("No se pudo eliminar el audio."));
      };

      transaction.onabort = () => {
        reject(transaction.error || new Error("Se canceló la eliminación."));
      };
    });
  }

  // Elimina todos los audios personales.
  async clearTracks() {
    const database = await this.openDatabase();

    return new Promise((resolve, reject) => {
      const transaction = database.transaction(
        this.storeName,
        "readwrite",
      );

      transaction.objectStore(this.storeName).clear();

      transaction.oncomplete = () => resolve(true);

      transaction.onerror = () => {
        reject(transaction.error || new Error("No se pudieron borrar los audios."));
      };

      transaction.onabort = () => {
        reject(transaction.error || new Error("Se canceló el borrado."));
      };
    });
  }

  // Devuelve el número de audios guardados.
  async getTrackCount() {
    const database = await this.openDatabase();

    return new Promise((resolve, reject) => {
      const transaction = database.transaction(
        this.storeName,
        "readonly",
      );

      const request = transaction.objectStore(this.storeName).count();

      request.onsuccess = () => resolve(request.result);

      request.onerror = () => {
        reject(request.error || new Error("No se pudo contar los audios."));
      };
    });
  }
}
