
import { auth } from "../config/firebaseConfig.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  FacebookAuthProvider,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  updateProfile
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

export default class AuthService {
  async registerWithEmail(email, password, profile = {}) {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    const displayName = profile.fullName || profile.nickname || "";

    if (displayName) {
      await updateProfile(credential.user, {
        displayName
      });
    }

    return credential.user;
  }

  async loginWithEmail(email, password) {
    const credential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    return credential.user;
  }

  async loginWithGoogle() {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({
      prompt: "select_account"
    });

    const credential = await signInWithPopup(auth, provider);
    return credential.user;
  }

  async loginWithFacebook() {
    const provider = new FacebookAuthProvider();
    provider.addScope("email");

    const credential = await signInWithPopup(auth, provider);
    return credential.user;
  }

  async logout() {
    await signOut(auth);
  }

  async resetPassword(email) {
    if (!email) {
      throw new Error("Introduce tu correo electrónico.");
    }

    await sendPasswordResetEmail(auth, email);
  }

  observeAuthState(callback) {
    return onAuthStateChanged(auth, callback);
  }

  getCurrentUser() {
    return auth.currentUser;
  }

  getErrorMessage(error) {
    const messages = {
      "auth/email-already-in-use": "Este correo ya está registrado.",
      "auth/invalid-email": "El correo electrónico no es válido.",
      "auth/weak-password": "La contraseña es demasiado débil.",
      "auth/user-not-found": "No existe una cuenta con ese correo.",
      "auth/wrong-password": "La contraseña es incorrecta.",
      "auth/invalid-credential": "El correo o la contraseña son incorrectos.",
      "auth/popup-closed-by-user": "Se cerró la ventana de autenticación.",
      "auth/account-exists-with-different-credential": "Ya existe una cuenta con otro método de acceso.",
      "auth/operation-not-allowed": "Este método de acceso no está habilitado.",
      "auth/network-request-failed": "No se pudo conectar con Firebase."
    };

    return messages[error.code] || error.message || "Ha ocurrido un error de autenticación.";
  }
}
