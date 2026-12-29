import { app, auth, db } from "./config/firebaseConfig.js";

console.log("Firebase inicializado correctamente");
console.log("Proyecto:", app.options.projectId);
console.log("Autenticación:", auth);
console.log("Firestore:", db);
