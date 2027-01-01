export default class SettingsView {
  constructor() {
    this.app = document.getElementById("app");
  }

  render(settings, capabilities = {}) {
    const checked = (value) => value ? "checked" : "";
    const selected = (value, expected) => value === expected ? "selected" : "";
    const toggle = (id, label, value, description = "") => `
      <label class="setting-row" for="${id}">
        <span class="setting-copy"><strong>${label}</strong>${description ? `<small>${description}</small>` : ""}</span>
        <input class="setting-switch" type="checkbox" id="${id}" ${checked(value)}>
      </label>`;
    const select = (id, label, value, options, description = "") => `
      <label class="setting-row setting-select-row" for="${id}">
        <span class="setting-copy"><strong>${label}</strong>${description ? `<small>${description}</small>` : ""}</span>
        <select id="${id}" class="setting-select">${options.map(([v, name]) => `<option value="${v}" ${selected(value, v)}>${name}</option>`).join("")}</select>
      </label>`;
    const section = (icon, title, description, content) => `
      <section class="settings-card"><div class="settings-section-heading"><span>${icon}</span><div><h2>${title}</h2><p>${description}</p></div></div>${content}</section>`;

    this.app.innerHTML = `
      <div class="settings-screen">
        <header class="settings-header">
          <button type="button" class="back-button" id="settings-back">← Inicio</button>
          <div class="settings-brand"><img src="assets/images/remotebook-icono.png" alt=""><h1>Configuración</h1></div>
        </header>
        <main class="settings-content">
          <section class="settings-intro">
            <h2>Personaliza RemoteBook</h2>
            <p>Administra la apariencia, las alertas, la privacidad y el comportamiento de la aplicación</p>
          </section>

          ${section("🎨", "Apariencia y diseño", "Personaliza cómo se muestra la aplicación.", `
            ${select("setting-theme", "Tema", settings.appearance.theme, [["light","Claro · Azul y blanco"],["dark","Oscuro · Naranja y negro"]])}
            ${select("setting-font", "Tamaño de fuente", settings.appearance.fontSize, [["small","Pequeño · 10–16 px"],["medium","Mediano · 14–20 px"],["large","Grande · 18–26 px"]])}
            ${select("setting-language", "Idioma", settings.appearance.language, [["es","Español"],["en","English"]])}
          `)}

          ${section("🔔", "Notificaciones", "Elige cuándo y cómo quieres recibir avisos.", `
            ${toggle("setting-notifications", "Activar alertas", settings.notifications.enabled, "Muestra avisos dentro de RemoteBook y notificaciones del navegador si das permiso.")}
            <div class="settings-subgroup"><h3>Tipos de alertas</h3>
              ${toggle("alert-book-added", "Libro añadido correctamente", settings.notifications.events.bookAdded)}
              ${toggle("alert-collection-added", "Libro guardado en Mi biblioteca", settings.notifications.events.collectionAdded)}
              ${toggle("alert-collection-removed", "Libro retirado de Mi biblioteca", settings.notifications.events.collectionRemoved)}
              ${toggle("alert-book-opened", "Al abrir la ficha de un libro", settings.notifications.events.bookOpened)}
              ${toggle("alert-limit", "Límite de 10 libros alcanzado", settings.notifications.events.limitReached)}
            </div>
            ${toggle("setting-sound", "Sonidos de aviso", settings.notifications.sound)}

            <div class="setting-actions">
              <button type="button" class="secondary-setting-button" id="open-audio-picker">
                📁 Mi música y efectos de sonido
              </button>
              <button type="button" class="secondary-setting-button" id="request-notifications">
                Permitir notificaciones
              </button>
            </div>
            <p class="setting-note" id="selected-audio-status">
              Administra tus 10 canciones personales y los efectos de sonido.
            </p>

            <p class="setting-note" id="notification-permission-status">Permiso del navegador: ${capabilities.notification || "sin consultar"}</p>
            ${toggle("setting-vibration", "Vibración", settings.notifications.vibration, "Disponible en dispositivos y navegadores compatibles.")}
            <div class="settings-subgroup"><h3>No molestar</h3>
              ${toggle("setting-dnd", "Activar horario de silencio", settings.notifications.dnd.enabled)}
              <div class="setting-time-grid"><label>Desde <input id="setting-dnd-start" type="time" value="${settings.notifications.dnd.start}"></label><label>Hasta <input id="setting-dnd-end" type="time" value="${settings.notifications.dnd.end}"></label></div>
            </div>
          `)}

          ${section("🎵","Música y Spotify","Explora las emisoras y playlists musicales disponibles.",`
            <div class="settings-static-row">
              <strong>Catálogo musical</strong>
              <span>17 playlists disponibles</span>
            </div>
            <div class="setting-actions">
              <button
                type="button"
                class="secondary-setting-button"
                id="open-spotify"
              >
                🎧 Explorar Spotify
              </button>
            </div>
            <p class="setting-note">
              RemoteBook utiliza enlaces y portadas de Spotify.
              No almacena canciones MP3 ni archivos de música.
            </p>
          `)}

          ${section("🔐", "Privacidad y permisos", "Controla los permisos que RemoteBook podrá solicitar cuando utilices una función.", `
            ${toggle("setting-camera", "Permitir uso de cámara", settings.privacy.camera, "Preferencia para fotografiar portadas. El navegador solicitará permiso al usar la cámara.")}
            ${toggle("setting-image-upload", "Permitir seleccionar imágenes del dispositivo", settings.privacy.imageUpload, "Permite preparar la selección de una portada desde archivos o galería.")}
            <div class="setting-actions"><button type="button" class="secondary-setting-button" id="test-camera">Comprobar permiso de cámara</button><button type="button" class="secondary-setting-button" id="test-location">Comprobar permiso de ubicación</button><button type="button" class="secondary-setting-button" id="share-contact-info" ${capabilities.contacts ? "" : "disabled"}>Seleccionar contacto</button></div>
            <p class="setting-note" id="privacy-permission-status">Ubicación y contactos solo se consultan si pulsas sus botones. Contactos: ${capabilities.contacts ? "API disponible" : "no compatible en este navegador"}.</p>
            ${toggle("setting-history", "Guardar historial de libros consultados", settings.privacy.history)}
            ${toggle("setting-analytics", "Permitir analítica de uso local", settings.privacy.analytics, "Actualmente no se envían datos a ningún servidor; esta opción queda como preferencia local.")}
            <div class="setting-actions"><button type="button" class="danger-setting-button" id="clear-history">Borrar historial de consultas</button></div>
          `)}

          ${section("📶", "Rendimiento, datos y almacenamiento", "Preferencias preparadas para las futuras descargas y documentos PDF.", `
            ${select("setting-network", "Uso de red para descargas", settings.performance.network, [["any","Wi-Fi o datos móviles"],["wifi","Solo Wi-Fi"]], "La preferencia se aplicará cuando se incorpore la descarga de archivos.")}
            ${toggle("setting-background-download", "Permitir descargas en segundo plano", settings.performance.backgroundDownload, "Preferencia para futuras descargas automáticas de PDF.")}
            ${toggle("setting-auto-download", "Descargar automáticamente libros de Mi biblioteca", settings.performance.autoDownload, "Si se desactiva, la ficha mostrará una opción de descarga manual cuando se implemente.")}
            ${select("setting-quality", "Calidad multimedia", settings.performance.quality, [["low","Baja · Ahorro de datos"],["normal","Normal"],["high","Alta"]])}
            ${select("setting-cache", "Gestión de caché", settings.performance.cache, [["standard","Estándar"],["reduced","Reducida"]])}
            <div class="setting-actions"><button type="button" class="secondary-setting-button" id="clear-cache">Limpiar caché de la aplicación</button></div>
          `)}

          ${section("⚙️", "Comportamiento y funciones", "Ajusta algunas acciones de la aplicación.", `
            ${toggle("setting-autoplay", "Reproducción automática", settings.behavior.autoplay, "Para contenidos audiovisuales compatibles.")}
            ${select("setting-order", "Orden del catálogo", settings.behavior.order, [["title-asc","Nombre · A a Z"],["title-desc","Nombre · Z a A"],["recent","Añadidos recientemente"]])}
            ${select("setting-units", "Unidades de medida", settings.behavior.units, [["metric","Métrico"],["imperial","Imperial"]])}
            ${toggle("setting-preview", "Mostrar vista previa de contenido", settings.behavior.preview)}
          `)}

          ${section("ⓘ", "Soporte e información legal", "Información de la aplicación.", `
            <div class="settings-static-row"><strong>Ayuda</strong><span>Canal de soporte pendiente de configurar</span></div>
            <div class="settings-static-row"><strong>Versión</strong><span>RemoteBook 1.2.0 (desarrollo)</span></div>
            <div class="settings-static-row"><strong>Términos y condiciones</strong><span>Pendiente de publicación</span></div>
            <div class="settings-static-row"><strong>Política de privacidad</strong><span>Pendiente de publicación</span></div>
          `)}
          <p class="settings-save-status" id="settings-save-status" aria-live="polite">Los cambios se guardan automáticamente en este dispositivo.</p>
        </main>
        <footer class="bottom-navigation settings-bottom-navigation">
          <button class="nav-item" type="button" id="home-nav"><span>⌂</span><small>Inicio</small></button>
          <button class="nav-item" type="button" id="collection-nav"><span>▤</span><small>Mi biblioteca</small></button>
          <button class="nav-item" type="button" id="add-book"><span>＋</span><small>Añadir</small></button>
          <button class="nav-item active" type="button" id="settings-nav"><span>⚙</span><small>Configuración</small></button>
        </footer>
      </div>`;
  }
}
