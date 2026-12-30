export default class AudioManager {
  constructor() {
    // Canal independiente para música de fondo.
    this.musicAudio = new Audio();
    this.musicAudio.preload = "auto";
    this.musicAudio.loop = true;
    this.musicAudio.volume = 0.5;

    // Canal independiente para efectos y preescuchas.
    this.effectAudio = new Audio();
    this.effectAudio.preload = "auto";
    this.effectAudio.loop = false;
    this.effectAudio.volume = 0.35;

    this.previewTimer = null;
    this.musicPreviewTimer = null;

    this.effectFadeTimer = null;
    this.musicFadeTimer = null;
    this.effectFadeInterval = null;
    this.musicFadeInterval = null;

    this.currentMusicPath = null;
    this.currentEffectPath = null;

    this.musicAudio.addEventListener("error", () => {
      console.error(
        "No se pudo cargar la música:",
        this.currentMusicPath,
        this.musicAudio.error,
      );
    });

    this.effectAudio.addEventListener("error", () => {
      console.error(
        "No se pudo cargar el efecto:",
        this.currentEffectPath,
        this.effectAudio.error,
      );
    });
  }

  // Reproduce música de fondo.
  async playMusic(source, options = {}) {
    if (!source) {
      console.warn("No se ha indicado una ruta de música.");
      return false;
    }

    const {
      volume = this.musicAudio.volume,
      loop = true,
      restart = false,
    } = options;

    try {
      this.clearMusicPreviewTimer();
      const sameTrack = this.currentMusicPath === source;
      this.musicAudio.volume = this.normalizeVolume(volume);
      this.musicAudio.loop = Boolean(loop);
      if (!sameTrack || restart) {
        this.musicAudio.pause();
        this.musicAudio.src = source;
        this.currentMusicPath = source;
        this.musicAudio.load();
      }

      await this.musicAudio.play();
      return true;
    } catch (error) {
      console.error("Error al reproducir la música:", error);
      return false;
    }
  }

  async previewMusic(source, options = {}) {
    const { duration = 8000, fadeDuration = 800, volume = 0.5 } = options;
    const played = await this.playMusic(source, {
      volume,
      loop: false,
      restart: true,
    });
    if (!played) return false;
    this.clearMusicPreviewTimer();
    this.musicPreviewTimer = setTimeout(
      () => {
        this.fadeOutAndStop(this.musicAudio, fadeDuration, "music");
        this.musicPreviewTimer = null;
      },
      Math.max(0, duration - fadeDuration),
    );
    return true;
  }

  clearMusicPreviewTimer() {
    if (this.musicPreviewTimer !== null) {
      clearTimeout(this.musicPreviewTimer);
      this.musicPreviewTimer = null;
    }
  }

  // Pausa la música de fondo.
  pauseMusic() {
    this.musicAudio.pause();
  }

  // Reanuda la música seleccionada.
  async resumeMusic() {
    if (!this.musicAudio.src) return false;

    try {
      await this.musicAudio.play();
      return true;
    } catch (error) {
      console.error("No se pudo reanudar la música:", error);
      return false;
    }
  }

  // Detiene la música y reinicia su posición.
  stopMusic() {
    this.clearMusicPreviewTimer();
    this.musicAudio.pause();
    this.musicAudio.currentTime = 0;
  }

  // Cambia el volumen de la música.
  setMusicVolume(volume) {
    this.musicAudio.volume = this.normalizeVolume(volume);
  }

  // Activa o desactiva la repetición de la música.
  setMusicLoop(enabled) {
    this.musicAudio.loop = Boolean(enabled);
  }

  // Reproduce un efecto de sonido.
  async playEffect(source, options = {}) {
    if (!source) {
      console.warn("No se ha indicado una ruta de efecto.");
      return false;
    }

    const { volume = 0.35, loop = false, restart = true } = options;

    try {
      this.clearPreviewTimer();

      this.effectAudio.pause();
      this.effectAudio.volume = this.normalizeVolume(volume);
      this.effectAudio.loop = Boolean(loop);

      if (restart || this.currentEffectPath !== source) {
        this.effectAudio.src = source;
        this.currentEffectPath = source;
        this.effectAudio.load();
      }

      await this.effectAudio.play();
      return true;
    } catch (error) {
      console.error("Error al reproducir el efecto:", error);
      return false;
    }
  }

  // Conserva compatibilidad con las llamadas actuales del controlador.
  play(source, options = {}) {
    return this.playEffect(source, options);
  }

  // Preescucha un efecto durante un máximo de 4 segundos.
  async previewEffect(source, options = {}) {
    const { duration = 4000, fadeDuration = 500, volume = 0.35 } = options;
    const played = await this.playEffect(source, {
      volume,
      loop: false,
      restart: true,
    });
    if (!played) return false;
    this.clearPreviewTimer();
    this.previewTimer = setTimeout(
      () => {
        this.fadeOutAndStop(this.effectAudio, fadeDuration, "effect");
        this.previewTimer = null;
      },
      Math.max(0, duration - fadeDuration),
    );
    return true;
  }

  // Detiene el efecto actual.
  stopEffect() {
    this.clearPreviewTimer();
    this.effectAudio.pause();
    this.effectAudio.currentTime = 0;
  }

  // Cambia el volumen de los efectos.
  setEffectVolume(volume) {
    this.effectAudio.volume = this.normalizeVolume(volume);
  }

  // Detiene todos los canales.
  stopAll() {
    this.stopMusic();
    this.stopEffect();
  }

  // Cancela el temporizador de preescucha.
  clearPreviewTimer() {
    if (this.previewTimer !== null) {
      clearTimeout(this.previewTimer);
      this.previewTimer = null;
    }
  }

  // Evita valores de volumen fuera del intervalo permitido.
  normalizeVolume(volume) {
    const value = Number(volume);

    if (!Number.isFinite(value)) return 0.5;

    return Math.min(1, Math.max(0, value));
  }

  // Libera los recursos cuando se destruye el gestor.
  destroy() {
    this.stopAll();

    this.musicAudio.removeAttribute("src");
    this.effectAudio.removeAttribute("src");

    this.musicAudio.load();
    this.effectAudio.load();

    this.currentMusicPath = null;
    this.currentEffectPath = null;
  }
  fadeOutAndStop(audio, duration = 500, type = "effect") {
    const isMusic = type === "music";

    const timerKey = isMusic ? "musicFadeTimer" : "effectFadeTimer";

    const intervalKey = isMusic ? "musicFadeInterval" : "effectFadeInterval";

    const oldTimer = this[timerKey];
    const oldInterval = this[intervalKey];

    if (oldTimer !== null) clearTimeout(oldTimer);
    if (oldInterval !== null) clearInterval(oldInterval);

    this[timerKey] = null;
    this[intervalKey] = null;

    if (audio.paused) return;

    const initialVolume = audio.volume;
    const startTime = performance.now();

    this[intervalKey] = setInterval(() => {
      const elapsed = performance.now() - startTime;
      const progress = Math.min(1, elapsed / duration);

      audio.volume = initialVolume * (1 - progress);

      if (progress >= 1) {
        clearInterval(this[intervalKey]);
        this[intervalKey] = null;

        audio.pause();
        audio.currentTime = 0;
      }
    }, 30);

    this[timerKey] = setTimeout(() => {
      if (this[intervalKey] !== null) {
        clearInterval(this[intervalKey]);
        this[intervalKey] = null;
      }

      audio.pause();
      audio.currentTime = 0;
      audio.volume = initialVolume;

      this[timerKey] = null;
    }, duration + 100);
  }
}
