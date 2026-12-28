import AppController from "./controllers/AppController.js";
// Crear la aplicación
const app = new AppController();
window.app = app;
app.start();
