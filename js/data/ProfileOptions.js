export const PROFESSION_OPTIONS = [
  { value: "estudiante", label: "Estudiante" },
  { value: "trabajador", label: "Trabajador/a" },
  { value: "autonomo", label: "Autónomo/a" },
  { value: "desempleado", label: "Desempleado/a" },
  { value: "jubilado", label: "Jubilado/a" },
  { value: "otro", label: "Otro" },
  { value: "no-indicar", label: "Prefiero no indicarlo" },
];

export const CONTENT_OPTIONS = [
  { value: "libros", label: "📚 Libros" },
  { value: "peliculas", label: "🎬 Películas" },
  { value: "series", label: "📺 Series" },
  { value: "audiolibros", label: "🎧 Audiolibros" },
];

export const GENRE_OPTIONS = [
  "Aventura", "Autobiografía", "Ciencia ficción", "Clásicos",
  "Crecimiento personal", "Distopía", "Drama", "Ensayo",
  "Fantasía", "Filosofía", "Misterio", "Novela histórica",
  "Novela negra", "Novela posapocalíptica", "Psicología",
  "Romance", "Suspense", "Terror", "Thriller",
];

export const MUSIC_OPTIONS = [
  "Balada", "Hip Hop", "Indie Pop",
  "Pop Electrónico", "Rock", "Salsa",
];

export function escapeProfileHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

export function renderCheckboxOptions(name, options, selected = []) {
  const values = new Set(Array.isArray(selected) ? selected : []);

  return options.map((option) => {
    const value = typeof option === "string" ? option : option.value;
    const label = typeof option === "string" ? option : option.label;

    return `
      <label class="preference-option">
        <input
          type="checkbox"
          name="${name}"
          value="${escapeProfileHTML(value)}"
          ${values.has(value) ? "checked" : ""}
        >
        <span>${escapeProfileHTML(label)}</span>
      </label>
    `;
  }).join("");
}

export function renderProfessionOptions(selected = "") {
  const normalize = (value) =>
    String(value ?? "").trim().toLocaleLowerCase("es");
  const selectedValue = normalize(selected);
  const selectedOption = PROFESSION_OPTIONS.find(
    (option) =>
      normalize(option.value) === selectedValue ||
      normalize(option.label) === selectedValue
  );
  const valueToSelect = selectedOption?.value || "";
  return `
    <option value="">Selecciona una opción</option>
    ${PROFESSION_OPTIONS.map(({ value, label }) => `
      <option
        value="${value}"
        ${valueToSelect === value ? "selected" : ""}
      >
        ${label}
      </option>
    `).join("")}
  `;
}
