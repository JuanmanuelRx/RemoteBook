
import { storage } from "../config/firebaseConfig.js";

import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-storage.js";

export default class StorageService {
  async uploadProfileImage(uid, file) {
    if (!uid || !file) return null;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      throw new Error("Formato de imagen no permitido.");
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new Error("La imagen no puede superar los 5 MB.");
    }

    const extension = file.type === "image/png"
      ? "png"
      : file.type === "image/webp"
        ? "webp"
        : "jpg";

    const imageRef = ref(
      storage,
      `users/${uid}/profile/profile.${extension}`
    );

    await uploadBytes(imageRef, file, {
      contentType: file.type
    });

    return getDownloadURL(imageRef);
  }

  async deleteProfileImage(uid, extension = "jpg") {
    if (!uid) return;

    const imageRef = ref(
      storage,
      `users/${uid}/profile/profile.${extension}`
    );

    try {
      await deleteObject(imageRef);
    } catch (error) {
      if (error.code !== "storage/object-not-found") {
        throw error;
      }
    }
  }
}
