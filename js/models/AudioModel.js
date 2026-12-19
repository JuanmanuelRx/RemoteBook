
import { audioCatalog } from "../data/audioCatalog.js";

export default class AudioModel {
  constructor(catalog = audioCatalog) {
    this.music = Array.isArray(catalog.music) ? catalog.music : [];
    this.effects = Array.isArray(catalog.effects) ? catalog.effects : [];
  }

  // Devuelve todas las canciones del catálogo.
  getAllMusic() {
    return [...this.music];
  }

  // Busca una canción mediante su identificador.
  getMusicById(id) {
    return this.music.find((song) => song.id === id) || null;
  }

  // Devuelve las canciones de un género concreto.
  getMusicByCategory(category) {
    if (!category) return [];

    const normalizedCategory = category.trim().toLowerCase();

    return this.music.filter(
      (song) => song.category?.trim().toLowerCase() === normalizedCategory,
    );
  }

  // Devuelve los géneros disponibles sin repetirlos.
  getCategories() {
    return [
      ...new Set(
        this.music
          .map((song) => song.category)
          .filter((category) => typeof category === "string" && category.trim()),
      ),
    ];
  }

  // Busca canciones por título, artista o género.
  searchMusic(searchText) {
    if (!searchText || !searchText.trim()) {
      return this.getAllMusic();
    }

    const search = searchText.trim().toLocaleLowerCase("es");

    return this.music.filter((song) =>
      [song.name, song.category]
        .filter(Boolean)
        .some((value) => value.toLocaleLowerCase("es").includes(search)),
    );
  }

  // Devuelve todos los efectos de sonido.
  getAllEffects() {
    return [...this.effects];
  }

  // Busca un efecto mediante su identificador.
  getEffectById(id) {
    return this.effects.find((effect) => effect.id === id) || null;
  }
}
