export default class SplashView {
  constructor() {
    this.app = document.getElementById("app");
  }
  render() {
    this.app.innerHTML = `
    <section class="splash-screen">
      <div class="splash-content">
        <img
        src="assets/images/remotebook-logo.png"
        alt="Logotipo de RemoteBook"
        class="splash-logo">
        <p class="splash-description">
          Tus libros y audiovisuales siempre contigo
        </p>
        <div class="loader"></div>
      </div>
    </section>`;
  }
}
