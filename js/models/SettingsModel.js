
const SETTINGS_STORAGE_KEY = "remotebook-settings";

export const DEFAULT_SETTINGS = {
  appearance: {
    theme: "light",
    fontSize: "medium",
    language: "es",
  },

  notifications: {
    enabled: true,
    events: {
      bookAdded: true,
      collectionAdded: true,
      collectionRemoved: true,
      bookOpened: false,
      limitReached: true,
    },
    sound: false,
    soundEffectId: null,
    vibration: false,
    dnd: {
      enabled: false,
      start: "22:00",
      end: "08:00",
    },
  },

  audio: {
    musicId: null,
    personalMusicId: null,
    soundEffectId: null,
    volume: 0.5,
    loop: true,
    musicEnabled: false,
  },

  privacy: {
    camera: false,
    imageUpload: true,
    history: true,
    analytics: false,
  },

  performance: {
    network: "any",
    backgroundDownload: false,
    autoDownload: false,
    quality: "normal",
    cache: "standard",
  },

  behavior: {
    autoplay: false,
    order: "title-asc",
    units: "metric",
    preview: true,
  },
};

export default class SettingsModel {
  constructor(storage = localStorage) {
    this.storage = storage;
  }

  getDefaults() {
    return structuredClone(DEFAULT_SETTINGS);
  }

  load() {
    try {
      const saved = JSON.parse(
        this.storage.getItem(SETTINGS_STORAGE_KEY) || "null",
      );

      if (!saved || typeof saved !== "object") {
        return this.getDefaults();
      }

      return {
        ...this.getDefaults(),
        ...saved,

        appearance: {
          ...DEFAULT_SETTINGS.appearance,
          ...saved.appearance,
        },

        notifications: {
          ...DEFAULT_SETTINGS.notifications,
          ...saved.notifications,

          events: {
            ...DEFAULT_SETTINGS.notifications.events,
            ...saved.notifications?.events,
          },

          dnd: {
            ...DEFAULT_SETTINGS.notifications.dnd,
            ...saved.notifications?.dnd,
          },
        },

        audio: {
          ...DEFAULT_SETTINGS.audio,
          ...saved.audio,
        },

        privacy: {
          ...DEFAULT_SETTINGS.privacy,
          ...saved.privacy,
        },

        performance: {
          ...DEFAULT_SETTINGS.performance,
          ...saved.performance,
        },

        behavior: {
          ...DEFAULT_SETTINGS.behavior,
          ...saved.behavior,
        },
      };
    } catch (error) {
      console.warn("No se pudo recuperar la configuración:", error);
      return this.getDefaults();
    }
  }

  save(settings) {
    try {
      this.storage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify(settings),
      );
      return true;
    } catch (error) {
      console.error("No se pudo guardar la configuración:", error);
      return false;
    }
  }

  reset() {
    const defaults = this.getDefaults();
    this.save(defaults);
    return defaults;
  }
}
