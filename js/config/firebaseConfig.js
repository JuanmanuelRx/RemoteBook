// js/config/firebaseConfig.js

import { initializeApp, getApp, getApps } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-storage.js";

// Configuración de RemoteBook
const firebaseConfig = {
    apiKey: "AIzaSyD-UJAf9J11UhPxGqNV0zfWu2hIfmR6XbQ",
    authDomain: "remotebook-e0a14.firebaseapp.com",
    projectId: "remotebook-e0a14",
    storageBucket: "remotebook-e0a14.firebasestorage.app",
    messagingSenderId: "405657732532",
    appId: "1:405657732532:web:703b794b95601d99979ee1",
    measurementId: "G-YKK423F1G9"
};

// Evitar inicializar Firebase más de una vez
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Servicios de Firebase
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };