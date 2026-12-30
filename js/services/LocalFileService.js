
export default class LocalFileService {
  constructor() {
    this.databaseName = "RemoteBookUserFilesDB";
    this.databaseVersion = 1;
    this.storeName = "profileImages";
    this.databasePromise = null;
  }

  openDatabase() {
    if (!("indexedDB" in window)) {
      return Promise.reject(
        new Error("Este navegador no admite IndexedDB.")
      );
    }

    if (this.databasePromise) {
      return this.databasePromise;
    }

    this.databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(
        this.databaseName,
        this.databaseVersion
      );

      request.onupgradeneeded = (event) => {
        const database = event.target.result;

        if (!database.objectStoreNames.contains(this.storeName)) {
          database.createObjectStore(this.storeName, {
            keyPath: "uid"
          });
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
          new Error("No se pudo abrir el almacenamiento local.")
        );
      };
    });

    return this.databasePromise;
  }

  validateImage(file) {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!(file instanceof Blob) || !allowedTypes.includes(file.type)) {
      throw new Error("Selecciona una imagen PNG, JPG o WebP.");
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new Error("La imagen no puede superar los 5 MB.");
    }
  }

  async saveProfileImage(uid, file) {
    if (!uid) throw new Error("No se ha identificado al usuario.");

    this.validateImage(file);

    const database = await this.openDatabase();

    return new Promise((resolve, reject) => {
      const transaction = database.transaction(
        this.storeName,
        "readwrite"
      );

      transaction.objectStore(this.storeName).put({
        uid,
        blob: file,
        name: file.name || "profile-image",
        type: file.type,
        size: file.size,
        updatedAt: new Date().toISOString()
      });

      transaction.oncomplete = () => resolve(true);

      transaction.onerror = () => {
        reject(
          transaction.error ||
          new Error("No se pudo guardar la fotografía.")
        );
      };

      transaction.onabort = () => {
        reject(
          transaction.error ||
          new Error("Se canceló el guardado de la fotografía.")
        );
      };
    });
  }

  async getProfileImage(uid) {
    if (!uid) return null;

    const database = await this.openDatabase();

    return new Promise((resolve, reject) => {
      const transaction = database.transaction(
        this.storeName,
        "readonly"
      );

      const request = transaction
        .objectStore(this.storeName)
        .get(uid);

      request.onsuccess = () => {
        resolve(request.result?.blob || null);
      };

      request.onerror = () => {
        reject(
          request.error ||
          new Error("No se pudo recuperar la fotografía.")
        );
      };
    });
  }

  async deleteProfileImage(uid) {
    if (!uid) return false;

    const database = await this.openDatabase();

    return new Promise((resolve, reject) => {
      const transaction = database.transaction(
        this.storeName,
        "readwrite"
      );

      transaction.objectStore(this.storeName).delete(uid);

      transaction.oncomplete = () => resolve(true);

      transaction.onerror = () => {
        reject(
          transaction.error ||
          new Error("No se pudo eliminar la fotografía.")
        );
      };
    });
  }
}
