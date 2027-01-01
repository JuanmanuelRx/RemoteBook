
import { audioCatalog } from "../data/audioCatalog.js";

export default class AudioModel {
  constructor(catalog = audioCatalog) {
    this.effects = Array.isArray(catalog.effects)
      ? catalog.effects
      : [];
  }

  getAllEffects() {
    return [...this.effects];
  }

  getEffectById(id) {
    return this.effects.find((effect) => effect.id === id) || null;
  }
}
