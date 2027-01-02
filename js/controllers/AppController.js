import SplashView from "../views/SplashView.js";
import HomeView from "../views/HomeView.js";
import LibraryView from "../views/LibraryView.js";
import CollectionView from "../views/CollectionView.js";
import AddBookView from "../views/AddBookView.js";
import LoginView from "../views/LoginView.js";
import RegisterView from "../views/RegisterView.js";
import ProfileView from "../views/ProfileView.js";
import SettingsView from "../views/SettingsView.js";
import AudioPickerView from "../views/AudioPickerView.js";
import SpotifyView from "../views/SpotifyView.js";
import BookSearchView from "../views/BookSearchView.js";
import ReaderView from "../views/ReaderView.js";

import AudioModel from "../models/AudioModel.js";
import SettingsModel from "../models/SettingsModel.js";
import SpotifyModel from "../models/SpotifyModel.js";
import BookModel from "../models/BookModel.js";

import AudioManager from "../utils/AudioManager.js";
import AudioStorage from "../utils/AudioStorage.js";

import AuthService from "../services/AuthService.js";
import UserService from "../services/UserService.js";
import LocalFileService from "../services/LocalFileService.js";
import LocationService from "../services/LocationService.js";
import SpotifyService from "../services/SpotifyService.js";
import BookApiService from "../services/BookApiService.js";

import { initialBooks } from "../data/catalog.js";

const COLLECTION_STORAGE_KEY = "remotebook-collection-ids";
const BOOKS_STORAGE_KEY = "remotebook-books";
const SETTINGS_STORAGE_KEY = "remotebook-settings";
const HISTORY_STORAGE_KEY = "remotebook-history";
// Usuario local de demostración

const LOCAL_USER = {
  // Datos de acceso para pruebas locales
  email: "user123@gmail.com",
  password: "remotebook1",

  // Datos que mostrará ProfileView
  uid: "local-demo-user",
  nickname: "lector123",
  fullName: "Usuario de Demostración",
  name: "Usuario de Demostración",

  photoURL: "assets/images/default-avatar.png",

  age: 22,
  profession: "Estudiante",
  bio: "Me encanta descubrir nuevas historias, leer novelas de fantasía y disfrutar del cine.",

  country: "España",
  province: "Madrid",
  city: "Getafe",

  contentTypes: ["libros", "peliculas", "series", "audiolibros"],

  favoriteGenres: [
    "Aventura",
    "Ciencia ficción",
    "Fantasía",
    "Misterio",
    "Thriller",
  ],

  musicGenres: ["Indie Pop", "Rock", "Pop Electrónico"],

  newsletter: false,
  createdAt: "2026-01-15T10:00:00.000Z",
};

const DEFAULT_SETTINGS = {
  appearance: { theme: "light", fontSize: "medium", language: "es" },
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
    dnd: { enabled: false, start: "22:00", end: "08:00" },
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

export default class AppController {
  constructor() {
    this.splashView = new SplashView();
    this.homeView = new HomeView();
    this.libraryView = new LibraryView();
    this.collectionView = new CollectionView();
    this.addBookView = new AddBookView();
    this.loginView = new LoginView();
    this.registerView = new RegisterView();
    this.profileView = new ProfileView();
    this.settingsView = new SettingsView();
    this.audioPickerView = new AudioPickerView();
    this.spotifyView = new SpotifyView();
    this.bookSearchView = new BookSearchView();
    this.readerView = new ReaderView();

    this.audioModel = new AudioModel();
    this.settingsModel = new SettingsModel();
    this.spotifyModel = new SpotifyModel();

    this.audioManager = new AudioManager();
    this.audioStorage = new AudioStorage();

    this.authService = new AuthService();
    this.userService = new UserService();
    this.localFileService = new LocalFileService();
    this.locationService = new LocationService();
    this.spotifyService = new SpotifyService();
    this.bookApiService = new BookApiService();

    this.profileImageUrl = null;
    this.authUnsubscribe = null;

    /*{
      name: LOCAL_USER.name,
      email: LOCAL_USER.email,
    }*/
    this.user = null;
    // Estado de autenticación
    this.isAuthenticated = false;

    this.selectedGenres = [];
    this.showAllGenres = false;
    this.searchMode = "OR";
    this.books = this.loadBooks();
    this.collectionIds = this.loadCollectionIds();
    this.settings = this.loadSettings();
    this.applySettings();
    this.currentView = null;
    this.currentParams = {};
    this.bindGlobalActions();
    this.personalMusicTracks = [];
    this.personalMusicUrl = null;
  }

  start() {
    this.navigate("splash");
    this.authUnsubscribe = this.authService.observeAuthState(
      async (authUser) => {
        try {
          if (authUser) {
            this.user = await this.userService.getCurrentUserProfile(authUser);
            // Si el perfil todavía no existe, creamos uno básico.
            if (!this.user) {
              this.user = await this.userService.createUserProfile(authUser, {
                nickname: authUser.displayName || "",
                fullName: authUser.displayName || "",
                email: authUser.email || "",
              });
            }
            this.isAuthenticated = true;
            this.navigate("home");
          } else {
            this.user = null;
            this.isAuthenticated = false;
            this.navigate("login");
          }
        } catch (error) {
          console.error("Error recuperando la sesión:", error);
          this.user = null;
          this.isAuthenticated = false;
          this.navigate("login");
        }
      },
    );
  }

  navigate(view, params = {}) {
    if (
      !this.isAuthenticated &&
      !["splash", "login", "register"].includes(view)
    ) {
      view = "login";
    }
    switch (view) {
      case "splash":
        this.showSplash();
        break;
      case "login":
        this.showLogin();
        break;
      case "register":
        this.showRegister();
        break;
      case "home":
        this.showHome(params);
        break;
      case "collection":
        this.showCollection(params);
        break;
      case "library":
        this.showLibrary(params.bookId, params.returnTo ?? "home");
        break;
      case "addBook":
        this.showAddBook(params);
        break;
      case "profile":
        this.showProfile(params);
        break;
      case "settings":
        this.showSettings(params);
        break;
      case "spotify":
        this.showSpotify();
        break;
      case "bookSearch":
        this.showBookSearch();
        break;
      case "reader":
        this.showReader(params.bookId, params.returnTo ?? "home");
        break;
      default:
        this.showHome(params);
    }
    this.currentView = view;
    this.currentParams = params;
  }

  bindGlobalActions() {
    this.app = document.getElementById("app");
    // Delegación de eventos para todas las vistas.
    this.app.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button || !this.app.contains(button)) return;
      // Selección de géneros.
      if (button.classList.contains("genre-button")) {
        this.toggleGenre(button.dataset.genre);
        return;
      }
      // Tipo de coincidencia: generalizado o específico.
      if (button.classList.contains("mode-button")) {
        this.setSearchMode(button.dataset.mode);
        return;
      }
      // Abrir la ficha de un libro.
      if (button.classList.contains("book-button")) {
        const returnTo = button.closest(".collection-screen")
          ? "collection"
          : "home";

        this.navigate("library", {
          bookId: Number(button.dataset.bookId),
          returnTo,
        });
        return;
      }
      // Navegación principal.
      switch (button.id) {
        case "profile-button":
          this.navigate("profile");
          break;

        case "toggle-genres":
          this.showAllGenres = !this.showAllGenres;
          this.navigate("home");
          break;

        case "home-nav":
        case "go-catalog":
          this.navigate("home");
          break;

        case "collection-nav":
          this.navigate("collection");
          break;

        case "add-book":
          this.navigate("addBook");
          break;

        case "settings-nav":
        case "settings-button":
          this.navigate("settings");
          break;
      }
    });
  }

  showSplash() {
    this.splashView.render();
  }

  loadBooks() {
    try {
      const stored = JSON.parse(
        localStorage.getItem(BOOKS_STORAGE_KEY) || "null",
      );
      if (Array.isArray(stored)) return stored;
    } catch (error) {
      console.warn("No se pudo recuperar el catálogo guardado:", error);
    }
    return [...initialBooks];
  }

  saveBooks() {
    try {
      localStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(this.books));
    } catch (error) {
      console.warn("No se pudo guardar el catálogo:", error);
    }
  }

  loadCollectionIds() {
    try {
      const stored = JSON.parse(
        localStorage.getItem(COLLECTION_STORAGE_KEY) || "[]",
      );
      if (!Array.isArray(stored)) return [];
      return [...new Set(stored.map(Number))]
        .filter((id) => this.books.some((book) => book.id === id))
        .slice(0, 10);
    } catch (error) {
      console.warn("No se pudo recuperar la colección guardada:", error);
      return [];
    }
  }

  saveCollectionIds() {
    try {
      localStorage.setItem(
        COLLECTION_STORAGE_KEY,
        JSON.stringify(this.collectionIds),
      );
    } catch (error) {
      console.warn("No se pudo guardar la colección:", error);
    }
  }

  getCollectionBooks() {
    return this.collectionIds
      .map((id) => this.books.find((book) => book.id === id))
      .filter(Boolean);
  }

  async showHome() {
    if (!this.isAuthenticated) {
      this.navigate("login");
      return;
    }
    // Liberar la URL de imagen anterior.
    if (this.profileImageUrl) {
      URL.revokeObjectURL(this.profileImageUrl);
      this.profileImageUrl = null;
    }
    // Mostrar inicialmente la foto del proveedor o el avatar predeterminado.
    const profilePhoto =
      this.user?.photoURL || "assets/images/default-avatar.png";
    this.homeView.render(
      this.books,
      this.selectedGenres,
      this.showAllGenres,
      this.searchMode,
      this.collectionIds,
      this.settings.behavior.order,
      profilePhoto,
    );
    // Recuperar la fotografía personalizada desde IndexedDB.
    try {
      const imageBlob = await this.localFileService.getProfileImage(
        this.user.uid,
      );
      if (imageBlob) {
        this.profileImageUrl = URL.createObjectURL(imageBlob);
        const image = document.getElementById("home-profile-image");
        if (image) {
          image.src = this.profileImageUrl;
        }
      }
    } catch (error) {
      console.error(
        "No se pudo cargar la fotografía del perfil en HomeView:",
        error,
      );
    }
    document
      .getElementById("search-book")
      ?.addEventListener("input", (event) => {
        const search = event.target.value.toLocaleLowerCase("es").trim();
        document.querySelectorAll(".ranking-item").forEach((item) => {
          item.style.display = item.textContent
            .toLocaleLowerCase("es")
            .includes(search)
            ? ""
            : "none";
        });
      });
    this.translateCurrentView();
  }

  showCollection() {
    this.collectionView.render(
      this.getCollectionBooks(),
      this.settings.behavior.order,
    );
    document
      .getElementById("home-nav")
      ?.addEventListener("click", () => this.showHome());
    document
      .getElementById("collection-nav")
      ?.addEventListener("click", () => this.showCollection());
    document
      .getElementById("go-catalog")
      ?.addEventListener("click", () => this.showHome());
    document.querySelectorAll(".book-button").forEach((button) => {
      button.addEventListener("click", () =>
        this.showLibrary(Number(button.dataset.bookId), "collection"),
      );
    });
    document
      .getElementById("add-book")
      ?.addEventListener("click", () => this.showAddBook());
    document
      .getElementById("settings-button")
      ?.addEventListener("click", () => this.showSettings());
    document
      .getElementById("settings-nav")
      ?.addEventListener("click", () => this.showSettings());
    this.translateCurrentView();
  }

  showLibrary(bookId, returnTo = "home") {
    const selectedBook = this.books.find((book) => book.id === bookId);
    if (!selectedBook) {
      console.error(`No se ha encontrado el contenido con id ${bookId}.`);
      return;
    }

    const isInCollection = this.collectionIds.includes(bookId);
    this.libraryView.render(
      selectedBook,
      isInCollection,
      this.collectionIds.length,
    );

    document
      .getElementById("open-integrated-reader")
      ?.addEventListener("click", () => {
        this.navigate("reader", {
          bookId: selectedBook.id,
          returnTo,
        });
      });

    this.translateCurrentView();
    this.recordBookVisit(bookId);
    this.notify(
      "bookOpened",
      "Ficha del libro",
      `Has abierto «${selectedBook.title}».`,
    );

    const returnView = () =>
      returnTo === "collection" ? this.showCollection() : this.showHome();
    document.getElementById("back-home")?.addEventListener("click", returnView);
    document
      .getElementById("back-home-footer")
      ?.addEventListener("click", returnView);

    document.querySelectorAll(".genre-link").forEach((button) => {
      button.addEventListener("click", () => {
        this.selectedGenres = [button.dataset.genre];
        this.searchMode = "OR";
        this.showAllGenres = true;
        this.showHome();
      });
    });

    document
      .getElementById("toggle-collection")
      ?.addEventListener("click", () => {
        if (this.collectionIds.includes(bookId)) {
          this.collectionIds = this.collectionIds.filter((id) => id !== bookId);
          this.notify(
            "collectionRemoved",
            "Libro retirado",
            `«${selectedBook.title}» se ha quitado de Mi biblioteca.`,
          );
        } else {
          if (this.collectionIds.length >= 10) {
            this.notify(
              "limitReached",
              "Biblioteca completa",
              "Has alcanzado el límite de 10 libros. Retira uno para añadir otro.",
            );
            return;
          }
          this.collectionIds.push(bookId);
          this.notify(
            "collectionAdded",
            "Libro guardado",
            `«${selectedBook.title}» se ha añadido a Mi biblioteca.`,
          );
        }
        this.saveCollectionIds();
        this.showLibrary(bookId, returnTo);
      });
  }

  showAddBook() {
    this.addBookView.render();
    this.translateCurrentView();
    document
      .getElementById("back-home")
      ?.addEventListener("click", () => this.showHome());
    document
      .getElementById("cancel-add-book")
      ?.addEventListener("click", () => this.showHome());
    document
      .getElementById("open-book-api-search")
      ?.addEventListener("click", () => {
        this.navigate("bookSearch");
      });

    document
      .getElementById("add-book-form")
      ?.addEventListener("submit", (event) => {
        event.preventDefault();
        const newBook = {
          id: Date.now(),
          title: document.getElementById("book-title").value.trim(),
          author: document.getElementById("book-author").value.trim(),
          description: document.getElementById("book-description").value.trim(),
          image:
            document.getElementById("book-image").value.trim() ||
            "assets/images/remotebook-icono.png",
          publisher:
            document.getElementById("book-publisher").value.trim() ||
            "No especificado",
          publicationDate:
            document.getElementById("book-date").value || "No especificada",
          genres: Array.from(
            document.querySelectorAll('input[name="book-genres"]:checked'),
          ).map((input) => input.value),
          pages:
            document.getElementById("book-pages").value || "No especificado",
          language:
            document.getElementById("book-language").value.trim() ||
            "No especificado",
          isbn:
            document.getElementById("book-isbn").value.trim() ||
            "No especificado",
          status: "En el catálogo",
          format: "Físico",
        };

        this.books.push(newBook);
        this.notify(
          "bookAdded",
          "Libro añadido correctamente",
          `«${newBook.title}» ya está disponible en el catálogo.`,
        );
        this.books.sort((a, b) =>
          a.title.localeCompare(b.title, "es", { sensitivity: "base" }),
        );
        this.saveBooks();
        // Al crear un libro se añade a la colección si todavía hay espacio.
        if (this.collectionIds.length < 10) {
          this.collectionIds.push(newBook.id);
          this.saveCollectionIds();
        }
        this.selectedGenres = [];
        this.showHome();
      });
  }

  showBookSearch() {
    this.bookSearchView.render();
    this.translateCurrentView();

    document
      .getElementById("back-add-book")
      ?.addEventListener("click", () => this.showAddBook());
    document
      .getElementById("book-search-form")
      ?.addEventListener("submit", async (event) => {
        event.preventDefault();

        const input = document.getElementById("book-search-query");
        const submit = document.getElementById("book-search-submit");
        const query = input.value.trim();

        if (!query) return;

        submit.disabled = true;
        this.bookSearchView.showMessage("Buscando libros...");

        try {
          const results = await this.bookApiService.searchBooks(query, 20);
          this.bookSearchView.showResults(results);
          this.bookSearchView.showMessage(
            results.length
              ? `${results.length} resultados encontrados.`
              : "No se han encontrado libros.",
          );
        } catch (error) {
          console.error("Error en la búsqueda de libros:", error);
          this.bookSearchView.showMessage(error.message);
        } finally {
          if (document.getElementById("book-search-submit")) {
            document.getElementById("book-search-submit").disabled = false;
          }
        }
      });

    document
      .getElementById("book-search-results")
      ?.addEventListener("click", async (event) => {
        const button = event.target.closest(".select-api-book");
        if (!button) return;
        const volumeId = button.dataset.volumeId;
        button.disabled = true;
        button.textContent = "Importando...";
        try {
          // Evitar duplicados de un mismo libro de Google Books.
          const existingBook = this.books.find(
            (book) =>
              book.source === "google-books" && book.externalId === volumeId,
          );
          if (existingBook) {
            this.showLibrary(existingBook.id, "home");
            return;
          }
          const volume = await this.bookApiService.getBookById(volumeId);
          const nextId =
            this.books.reduce(
              (max, book) => Math.max(max, Number(book.id) || 0),
              0,
            ) + 1;
          const newBook = BookModel.fromGoogleBooks(volume, nextId);
          this.books.push(newBook);
          this.books.sort((a, b) =>
            a.title.localeCompare(b.title, "es", {
              sensitivity: "base",
            }),
          );
          this.saveBooks();
          this.notify(
            "bookAdded",
            "Libro importado",
            `«${newBook.title}» se ha añadido al catálogo.`,
          );
          // No se añade automáticamente a Mi biblioteca:
          // el usuario podrá hacerlo desde la ficha.
          this.showLibrary(newBook.id, "home");
        } catch (error) {
          console.error("Error importando libro:", error);
          this.bookSearchView.showMessage(
            error.message || "No se ha podido importar el libro.",
          );
          button.disabled = false;
          button.textContent = "Importar al catálogo";
        }
      });
  }

  showReader(bookId, returnTo = "home") {
    const selectedBook = this.books.find((book) => book.id === Number(bookId));
    if (!selectedBook) {
      console.error("No se ha encontrado el libro para abrir el lector.");
      return;
    }
    this.readerView.render(selectedBook);
    this.translateCurrentView();
    document.getElementById("reader-back")?.addEventListener("click", () => {
      this.showLibrary(selectedBook.id, returnTo);
    });
  }

  showLogin() {
    this.loginView.render();
    const form = document.getElementById("login-form");
    const password = document.getElementById("login-password");
    const toggle = document.getElementById("toggle-login-password");
    const message = document.getElementById("login-message");
    toggle?.addEventListener("click", () => {
      const visible = password.type === "password";
      password.type = visible ? "text" : "password";
      toggle.textContent = visible ? "Ocultar" : "Mostrar";
      toggle.setAttribute("aria-pressed", String(visible));
    });

    document.getElementById("go-to-register")?.addEventListener("click", () => {
      this.navigate("register");
    });

    const googleButton = document.getElementById("login-google");
    const facebookButton = document.getElementById("login-facebook");

    googleButton?.addEventListener("click", () => {
      this.handleSocialAuth("google", message, [googleButton, facebookButton]);
    });

    facebookButton?.addEventListener("click", () => {
      this.handleSocialAuth("facebook", message, [
        googleButton,
        facebookButton,
      ]);
    });

    form?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const email = document.getElementById("login-email").value.trim();
      const passwordValue = password.value;
      if (!email || !passwordValue) {
        message.textContent = "Completa todos los campos.";
        return;
      }
      const submit = document.getElementById("login-submit");
      submit.disabled = true;
      message.textContent = "Iniciando sesión...";
      try {
        await this.authService.loginWithEmail(email, passwordValue);
        // El observador de Firebase abrirá HomeView.
      } catch (error) {
        message.textContent = this.authService.getErrorMessage(error);
      } finally {
        submit.disabled = false;
      }
    });
  }

  async handleSocialAuth(provider, message, buttons) {
    buttons.forEach((button) => {
      button.disabled = true;
    });
    message.textContent = `Conectando con ${provider}...`;
    try {
      let authUser;

      if (provider === "google") {
        authUser = await this.authService.loginWithGoogle();
      } else if (provider === "facebook") {
        authUser = await this.authService.loginWithFacebook();
      } else {
        throw new Error("Proveedor de acceso no válido.");
      }
      if (!authUser) {
        throw new Error("No se pudo completar la autenticación.");
      }
      message.textContent = "Autenticación correcta. Cargando perfil...";
      // El observador de Firebase en start() se encargará
      // de recuperar o crear el perfil y abrir HomeView.
    } catch (error) {
      console.error(`Error de autenticación con ${provider}:`, error);
      message.textContent = this.authService.getErrorMessage(error);
    } finally {
      buttons.forEach((button) => {
        button.disabled = false;
      });
    }
  }

  async setupLocationSelectors(prefix, savedUser = {}) {
    const countrySelect = document.getElementById(`${prefix}-country`);
    const regionSelect = document.getElementById(`${prefix}-province`);
    const citySelect = document.getElementById(`${prefix}-city`);

    if (!countrySelect || !regionSelect || !citySelect) return;

    const setOptions = (select, items, placeholder, selected = "") => {
      select.innerHTML = "";

      const first = document.createElement("option");
      first.value = "";
      first.textContent = placeholder;
      select.appendChild(first);

      items.forEach((item) => {
        const option = document.createElement("option");
        option.value = item.code || item.id;
        option.textContent = item.name;
        option.dataset.name = item.name;
        option.dataset.type = item.type || "";
        select.appendChild(option);
      });

      if (selected) select.value = selected;
    };

    const addLegacyOption = (select, name, prefixValue) => {
      if (!name) return;

      const option = document.createElement("option");
      option.value = `${prefixValue}:${name}`;
      option.textContent = `${name} (guardado anteriormente)`;
      option.dataset.name = name;
      option.dataset.legacy = "true";
      select.appendChild(option);

      select.value = option.value;
    };

    setOptions(countrySelect, [], "Cargando países...");

    try {
      const countries = await this.locationService.getCountries();

      setOptions(
        countrySelect,
        countries.map((item) => ({
          code: item.code,
          name: item.name,
        })),
        "Selecciona un país",
      );

      const oldCountry = savedUser.countryCode
        ? countries.find(
            (item) =>
              item.code.toUpperCase() === savedUser.countryCode.toUpperCase(),
          )
        : await this.locationService.findCountry(savedUser.country);

      if (oldCountry) {
        countrySelect.value = oldCountry.code;
        await loadRegions(oldCountry.code, true);
      } else if (savedUser.country) {
        addLegacyOption(countrySelect, savedUser.country, "legacy-country");
      }
    } catch (error) {
      console.error("No se pudieron cargar los países:", error);
      setOptions(countrySelect, [], "No se pudieron cargar los países");
    }

    async function loadCities(countryCode, regionCode, restore = false) {
      citySelect.disabled = true;
      setOptions(citySelect, [], "Cargando ciudades...");

      if (!countryCode || !regionCode) {
        setOptions(citySelect, [], "Selecciona primero una región");
        return;
      }

      try {
        const cities = await this.locationService.getCities(
          countryCode,
          regionCode,
        );

        setOptions(citySelect, cities, "Selecciona una ciudad");
        citySelect.disabled = false;

        if (restore && savedUser.city) {
          const oldCity = savedUser.cityId
            ? cities.find((item) => item.id === savedUser.cityId)
            : await this.locationService.findCity(
                countryCode,
                regionCode,
                savedUser.city,
              );

          if (oldCity) {
            citySelect.value = oldCity.id;
          } else {
            addLegacyOption(citySelect, savedUser.city, "legacy-city");
          }
        }
      } catch (error) {
        console.error("No se pudieron cargar las ciudades:", error);
        setOptions(citySelect, [], "Error cargando ciudades");

        if (restore && savedUser.city) {
          addLegacyOption(citySelect, savedUser.city, "legacy-city");
        }
      }
    }

    async function loadRegions(countryCode, restore = false) {
      regionSelect.disabled = true;
      citySelect.disabled = true;

      setOptions(regionSelect, [], "Cargando regiones...");
      setOptions(citySelect, [], "Selecciona primero una región");

      try {
        const regions = await this.locationService.getRegions(countryCode);

        setOptions(regionSelect, regions, "Selecciona una región");
        regionSelect.disabled = false;

        if (restore && savedUser.province) {
          const oldRegion = savedUser.regionCode
            ? regions.find((item) => item.code === savedUser.regionCode)
            : await this.locationService.findRegion(
                countryCode,
                savedUser.province,
              );

          if (oldRegion) {
            regionSelect.value = oldRegion.code;
            await loadCities(countryCode, oldRegion.code, true);
          } else {
            addLegacyOption(regionSelect, savedUser.province, "legacy-region");

            if (savedUser.city) {
              addLegacyOption(citySelect, savedUser.city, "legacy-city");
            }
          }
        }
      } catch (error) {
        console.error("No se pudieron cargar las regiones:", error);
        setOptions([], [], "Error cargando regiones");

        if (restore && savedUser.province) {
          addLegacyOption(regionSelect, savedUser.province, "legacy-region");

          if (savedUser.city) {
            addLegacyOption(citySelect, savedUser.city, "legacy-city");
          }
        }
      }
    }

    countrySelect.addEventListener("change", async () => {
      const countryCode = countrySelect.value;

      setOptions(regionSelect, [], "Selecciona primero una región");
      setOptions(citySelect, [], "Selecciona primero una región");

      regionSelect.disabled = true;
      citySelect.disabled = true;

      if (countryCode && !countryCode.startsWith("legacy:")) {
        await loadRegions.call(this, countryCode);
      }
    });

    regionSelect.addEventListener("change", async () => {
      citySelect.disabled = true;
      setOptions(citySelect, [], "Selecciona primero una región");

      const countryCode = countrySelect.value;
      const regionCode = regionSelect.value;

      if (
        countryCode &&
        regionCode &&
        !countryCode.startsWith("legacy:") &&
        !regionCode.startsWith("legacy:")
      ) {
        await loadCities.call(this, countryCode, regionCode);
      }
    });

    // Vincular los métodos anidados al controlador.
    loadRegions = loadRegions.bind(this);
    loadCities = loadCities.bind(this);

    // La carga inicial ya ha recuperado los valores guardados.
  }

  getLocationFormData(prefix) {
    const country = document.getElementById(`${prefix}-country`);
    const region = document.getElementById(`${prefix}-province`);
    const city = document.getElementById(`${prefix}-city`);

    const selectedCountry = country?.selectedOptions[0];
    const selectedRegion = region?.selectedOptions[0];
    const selectedCity = city?.selectedOptions[0];

    const isLegacy = (option) => !option || option.dataset.legacy === "true";

    const countryLegacy = country?.value.startsWith("legacy:");
    const regionLegacy = region?.value.startsWith("legacy:");

    return {
      country: selectedCountry?.dataset.name || "",
      countryCode: countryLegacy ? "" : country?.value || "",

      province: selectedRegion?.dataset.name || "",
      regionCode: isLegacy(selectedRegion) ? "" : region?.value || "",
      regionType: selectedRegion?.dataset.type || "",

      city: selectedCity?.dataset.name || "",
      cityId: isLegacy(selectedCity) ? "" : city?.value || "",
    };
  }

  async showRegister() {
    this.registerView.render();
    try {
      await this.setupLocationSelectors("register");
    } catch (error) {
      console.error("Error inicializando ubicación del registro:", error);
    }
    const form = document.getElementById("register-form");
    const message = document.getElementById("register-message");
    const password = document.getElementById("register-password");
    const passwordConfirm = document.getElementById(
      "register-password-confirm",
    );
    const toggle = document.getElementById("toggle-register-password");
    const imageInput = document.getElementById("profile-image");
    const imagePreview = document.getElementById("profile-image-preview");

    const googleButton = document.getElementById("register-google");
    const facebookButton = document.getElementById("register-facebook");

    const socialButtons = [googleButton, facebookButton].filter(Boolean);

    const registerWithSocial = (provider) => {
      const terms = document.getElementById("register-terms");

      if (!terms?.checked) {
        message.textContent =
          "Debes aceptar las condiciones de uso y privacidad.";
        terms?.focus();
        return;
      }
      this.handleSocialAuth(provider, message, socialButtons);
    };

    googleButton?.addEventListener("click", () => {
      registerWithSocial("google");
    });

    facebookButton?.addEventListener("click", () => {
      registerWithSocial("facebook");
    });

    document
      .getElementById("go-to-login")
      ?.addEventListener("click", (event) => {
        event.preventDefault();
        this.navigate("login");
      });
    toggle?.addEventListener("click", () => {
      const visible = password.type === "password";
      password.type = visible ? "text" : "password";
      toggle.textContent = visible ? "Ocultar" : "Mostrar";
      toggle.setAttribute("aria-pressed", String(visible));
    });
    imageInput?.addEventListener("change", () => {
      const file = imageInput.files[0];
      if (!file) return;
      const allowedTypes = ["image/png", "image/jpeg", "image/webp"];
      if (!allowedTypes.includes(file.type) || file.size > 5 * 1024 * 1024) {
        message.textContent = "Selecciona PNG, JPG o WebP de máximo 5 MB.";
        imageInput.value = "";
        return;
      }
      imagePreview.src = URL.createObjectURL(file);
      message.textContent = "";
    });

    form?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const email = document
        .getElementById("register-email")
        .value.trim()
        .toLowerCase();
      const passwordValue = password.value;
      const confirmation = passwordConfirm.value;
      const nickname = document
        .getElementById("register-nickname")
        .value.trim();
      const imageFile = imageInput?.files?.[0] || null;
      if (passwordValue.length < 8) {
        message.textContent = "La contraseña debe tener al menos 8 caracteres.";
        return;
      }

      if (passwordValue !== confirmation) {
        message.textContent = "Las contraseñas no coinciden.";
        passwordConfirm.focus();
        return;
      }

      if (nickname.length < 3) {
        message.textContent = "El nickname debe tener al menos 3 caracteres.";
        return;
      }

      if (!document.getElementById("register-terms").checked) {
        message.textContent = "Debes aceptar las condiciones de uso.";
        return;
      }

      const submit = document.getElementById("register-submit");
      submit.disabled = true;
      message.textContent = "Creando tu cuenta...";

      try {
        const registrationData = {
          nickname,
          email,
          fullName: document.getElementById("register-fullname").value.trim(),
          age: document.getElementById("register-age").value,
          profession: document.getElementById("register-profession").value,
          bio: document.getElementById("register-bio").value.trim(),
          ...this.getLocationFormData("register"),

          contentTypes: Array.from(
            document.querySelectorAll('input[name="contentTypes"]:checked'),
          ).map((input) => input.value),

          favoriteGenres: Array.from(
            document.querySelectorAll('input[name="favoriteGenres"]:checked'),
          ).map((input) => input.value),

          musicGenres: Array.from(
            document.querySelectorAll('input[name="musicGenres"]:checked'),
          ).map((input) => input.value),

          newsletter: document.getElementById("register-news").checked,
        };

        // 1. Crear la cuenta de Firebase Authentication.
        const authUser = await this.authService.registerWithEmail(
          email,
          passwordValue,
          registrationData,
        );

        // 2. Guardar fotografía localmente, si se ha seleccionado.
        if (imageFile) {
          try {
            await this.localFileService.saveProfileImage(
              authUser.uid,
              imageFile,
            );
            registrationData.hasCustomPhoto = true;
          } catch (photoError) {
            console.warn(
              "No se pudo guardar la fotografía. Se continuará sin ella:",
              photoError,
            );
            registrationData.hasCustomPhoto = false;
          }
        }

        // 3. Crear el perfil en Firestore.
        this.user = await this.userService.createUserProfile(
          authUser,
          registrationData,
        );

        // 4. Actualizar el estado local.
        this.isAuthenticated = true;
        message.textContent = "¡Cuenta creada correctamente!";

        this.navigate("home");
      } catch (error) {
        console.error("Error durante el registro:", error);
        message.textContent = this.authService.getErrorMessage(error);

        // Si falló Firestore o Storage después de crear Authentication,
        // la cuenta puede existir aunque el perfil esté incompleto.
        if (this.authService.getCurrentUser()) {
          console.error(
            "La cuenta de Authentication puede haberse creado. " +
              "Comprueba su perfil antes de volver a registrarla.",
          );
        }
      } finally {
        submit.disabled = false;
      }
    });
  }

  async showProfile() {
    if (!this.isAuthenticated || !this.user?.uid) {
      this.showLogin();
      return;
    }

    // Liberar la URL anterior para evitar acumular recursos.
    if (this.profileImageUrl) {
      URL.revokeObjectURL(this.profileImageUrl);
      this.profileImageUrl = null;
    }

    this.profileView.render(this.user, this.collectionIds.length);

    this.translateCurrentView();

    // Recuperar la fotografía local.
    try {
      const imageBlob = await this.localFileService.getProfileImage(
        this.user.uid,
      );

      if (imageBlob) {
        this.profileImageUrl = URL.createObjectURL(imageBlob);

        const image = document.getElementById("profile-avatar-image");

        if (image) {
          image.src = this.profileImageUrl;
        }
      }
    } catch (error) {
      console.error("No se pudo recuperar la foto de perfil:", error);
    }

    document
      .getElementById("back-home")
      ?.addEventListener("click", () => this.showHome());

    document
      .getElementById("profile-library")
      ?.addEventListener("click", () => this.showCollection());

    document
      .getElementById("profile-settings")
      ?.addEventListener("click", () => this.showSettings());

    document
      .getElementById("profile-edit")
      ?.addEventListener("click", () => this.showProfileEdit());

    document
      .getElementById("logout-button")
      ?.addEventListener("click", async () => {
        try {
          await this.authService.logout();
        } catch (error) {
          console.error("Error cerrando sesión:", error);
        }
      });
  }

  async showProfileEdit() {
    if (!this.isAuthenticated || !this.user?.uid) {
      this.showLogin();
      return;
    }

    this.profileView.renderEdit(this.user);
    try {
      await this.setupLocationSelectors("edit", this.user);
    } catch (error) {
      console.error("Error recuperando la ubicación del perfil:", error);
    }
    this.translateCurrentView();

    const form = document.getElementById("profile-edit-form");
    const message = document.getElementById("profile-edit-message");
    const imageInput = document.getElementById("edit-profile-image");
    const imagePreview = document.getElementById("edit-profile-preview");
    const removePhoto = document.getElementById("remove-profile-photo");
    const saveButton = document.getElementById("save-profile-button");

    let previewUrl = null;

    // Cargar la fotografía que ya está guardada en IndexedDB.
    try {
      const currentImage = await this.localFileService.getProfileImage(
        this.user.uid,
      );

      if (currentImage && imagePreview) {
        previewUrl = URL.createObjectURL(currentImage);
        imagePreview.src = previewUrl;
      }
    } catch (error) {
      console.error("No se pudo cargar la fotografía actual:", error);
    }

    // Previsualizar una nueva fotografía.
    imageInput?.addEventListener("change", () => {
      const file = imageInput.files?.[0];
      if (!file) return;

      const allowedTypes = ["image/png", "image/jpeg", "image/webp"];

      if (!allowedTypes.includes(file.type) || file.size > 5 * 1024 * 1024) {
        message.textContent = "Selecciona PNG, JPG o WebP de máximo 5 MB.";
        imageInput.value = "";
        return;
      }

      if (previewUrl) URL.revokeObjectURL(previewUrl);

      previewUrl = URL.createObjectURL(file);
      imagePreview.src = previewUrl;
      message.textContent = "";

      // Una nueva imagen sustituye la opción de eliminar la anterior.
      if (removePhoto) removePhoto.checked = false;
    });

    removePhoto?.addEventListener("change", () => {
      if (removePhoto.checked && !imageInput?.files?.length) {
        imagePreview.src = "assets/images/default-avatar.png";
      } else if (!removePhoto.checked) {
        this.localFileService.getProfileImage(this.user.uid).then((blob) => {
          if (!imageInput?.files?.length && blob) {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
            previewUrl = URL.createObjectURL(blob);
            imagePreview.src = previewUrl;
          }
        });
      }
    });

    const goBack = () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      this.showProfile();
    };

    document
      .getElementById("cancel-profile-edit")
      ?.addEventListener("click", goBack);

    document
      .getElementById("cancel-profile-edit-footer")
      ?.addEventListener("click", goBack);

    form?.addEventListener("submit", async (event) => {
      event.preventDefault();

      const nickname = document.getElementById("edit-nickname").value.trim();
      const fullName = document.getElementById("edit-fullname").value.trim();
      const ageValue = document.getElementById("edit-age").value;

      if (nickname.length < 3) {
        message.textContent = "El nickname debe tener al menos 3 caracteres.";
        return;
      }

      const imageFile = imageInput?.files?.[0] || null;

      const getCheckedValues = (name) =>
        Array.from(
          document.querySelectorAll(`input[name="${name}"]:checked`),
        ).map((input) => input.value);

      const profileData = {
        nickname,
        fullName,
        age: ageValue ? Number(ageValue) : null,

        profession: document.getElementById("edit-profession").value,
        bio: document.getElementById("edit-bio").value.trim(),

        ...this.getLocationFormData("edit"),

        contentTypes: getCheckedValues("editContentTypes"),
        favoriteGenres: getCheckedValues("editFavoriteGenres"),
        musicGenres: getCheckedValues("editMusicGenres"),

        newsletter: document.getElementById("edit-newsletter").checked,
      };

      saveButton.disabled = true;
      message.textContent = "Guardando cambios...";

      try {
        // Guardar o eliminar la fotografía en el dispositivo.
        if (imageFile) {
          await this.localFileService.saveProfileImage(
            this.user.uid,
            imageFile,
          );
          profileData.hasCustomPhoto = true;
        } else if (removePhoto?.checked) {
          await this.localFileService.deleteProfileImage(this.user.uid);
          profileData.hasCustomPhoto = false;
        }

        // Actualizar los datos del usuario en Firestore.
        await this.userService.updateUserProfile(this.user.uid, profileData);

        // Recuperar el perfil actualizado.
        const authUser = this.authService.getCurrentUser();

        this.user = await this.userService.getCurrentUserProfile(authUser);

        if (previewUrl) URL.revokeObjectURL(previewUrl);

        this.showToast("Tu perfil se ha actualizado correctamente.");
        await this.showProfile();
      } catch (error) {
        console.error("Error actualizando el perfil:", error);
        message.textContent =
          error.message || "No se pudieron guardar los cambios.";
        saveButton.disabled = false;
      }
    });
  }

  async showSpotify() {
    if (!this.isAuthenticated) {
      this.navigate("login");
      return;
    }
    this.renderSpotifyCatalog();
    document
      .getElementById("spotify-back")
      ?.addEventListener("click", () => this.showSettings());
  }

  renderSpotifyCatalog() {
    const playlists = this.spotifyModel.getAllPlaylists();
    const genres = this.spotifyModel.getGenres();
    this.spotifyView.render(playlists, genres);
    this.spotifyView.loadCovers(this.spotifyService);
    document
      .getElementById("spotify-search")
      ?.addEventListener("input", (event) => {
        const value = event.target.value;
        const cursor = event.target.selectionStart;
        this.spotifyView.searchText = value;
        this.renderSpotifyCatalog();
        const search = document.getElementById("spotify-search");
        search?.focus();
        search?.setSelectionRange(cursor, cursor);
      });
    document.querySelectorAll("[data-spotify-genre]").forEach((button) => {
      button.addEventListener("click", () => {
        this.spotifyView.selectedGenre = button.dataset.spotifyGenre;
        this.renderSpotifyCatalog();
      });
    });
  }

  bindSpotifyFilters() {
    document.querySelectorAll("[data-spotify-genre]").forEach((button) => {
      button.addEventListener("click", () => {
        this.spotifyView.selectedGenre = button.dataset.spotifyGenre;
        this.spotifyView.render(
          this.spotifyModel.getAllPlaylists(),
          this.spotifyModel.getGenres(),
        );
        this.spotifyView.loadCovers(this.spotifyService);
        this.bindSpotifyFilters();
        this.bindSpotifySearch();
      });
    });
  }

  bindSpotifySearch() {
    document
      .getElementById("spotify-search")
      ?.addEventListener("input", (event) => {
        this.spotifyView.searchText = event.target.value;
        this.spotifyView.render(
          this.spotifyModel.getAllPlaylists(),
          this.spotifyModel.getGenres(),
        );
        this.spotifyView.loadCovers(this.spotifyService);
        this.bindSpotifyFilters();
        this.bindSpotifySearch();
      });
  }

  loadSettings() {
    return this.settingsModel.load();
  }

  saveSettings() {
    const saved = this.settingsModel.save(this.settings);
    if (saved) {
      this.applySettings();
    }
    return saved;
  }

  applySettings() {
    const isDark = this.settings.appearance.theme === "dark";
    // Activar la clase que utiliza styles.css.
    document.body.classList.toggle("theme-dark", isDark);
    document.body.classList.toggle("theme-light", !isDark);
    // Mantener también el atributo data-theme.
    document.documentElement.dataset.theme =
      this.settings.appearance.theme === isDark ? "dark" : "light";
    document.documentElement.dataset.language =
      this.settings.appearance.language;
    document.documentElement.lang = this.settings.appearance.language;
    const themeColor =
      document.querySelector('meta[name="theme-color"]') ||
      document.createElement("meta");
    themeColor.name = "theme-color";
    themeColor.content =
      this.settings.appearance.theme === "dark" ? "#171a1d" : "#0879ed";
    if (!themeColor.parentNode) document.head.appendChild(themeColor);
    const fontSizes = { small: "13px", medium: "17px", large: "22px" };
    document.documentElement.style.setProperty(
      "--app-font-size",
      fontSizes[this.settings.appearance.fontSize] || "17px",
    );
    document.documentElement.style.setProperty(
      "--app-font-scale",
      this.settings.appearance.fontSize === "small"
        ? "0.92"
        : this.settings.appearance.fontSize === "large"
          ? "1.12"
          : "1",
    );
    this.translateCurrentView();
  }

  showSettings() {
    const notificationStatus =
      "Notification" in window ? Notification.permission : "no compatible";
    const contactsAvailable = Boolean(navigator.contacts?.select);
    this.settingsView.render(this.settings, {
      notification: notificationStatus,
      contacts: contactsAvailable,
    });
    this.translateCurrentView();
    document.getElementById("settings-back")?.addEventListener("click", () => {
      this.showHome();
    });
    document.getElementById("open-spotify")?.addEventListener("click", () => {
      this.navigate("spotify");
    });
    const simpleBindings = {
      "setting-theme": ["appearance", "theme"],
      "setting-font": ["appearance", "fontSize"],
      "setting-language": ["appearance", "language"],
      "setting-notifications": ["notifications", "enabled"],
      "setting-sound": ["notifications", "sound"],
      "setting-vibration": ["notifications", "vibration"],
      "setting-dnd": ["notifications", "dnd", "enabled"],
      "setting-dnd-start": ["notifications", "dnd", "start"],
      "setting-dnd-end": ["notifications", "dnd", "end"],
      "setting-camera": ["privacy", "camera"],
      "setting-image-upload": ["privacy", "imageUpload"],
      "setting-history": ["privacy", "history"],
      "setting-analytics": ["privacy", "analytics"],
      "setting-network": ["performance", "network"],
      "setting-background-download": ["performance", "backgroundDownload"],
      "setting-auto-download": ["performance", "autoDownload"],
      "setting-quality": ["performance", "quality"],
      "setting-cache": ["performance", "cache"],
      "setting-autoplay": ["behavior", "autoplay"],
      "setting-order": ["behavior", "order"],
      "setting-units": ["behavior", "units"],
      "setting-preview": ["behavior", "preview"],
    };
    Object.entries(simpleBindings).forEach(([id, path]) => {
      const control = document.getElementById(id);
      control?.addEventListener("change", () => {
        let target = this.settings;
        path.slice(0, -1).forEach((key) => (target = target[key]));
        target[path[path.length - 1]] =
          control.type === "checkbox" ? control.checked : control.value;
        this.saveSettings();
        if (id === "setting-language") {
          this.showSettings();
          return;
        }
        const status = document.getElementById("settings-save-status");
        if (status)
          status.textContent = "Configuración guardada en este dispositivo.";
      });
    });
    Object.entries(this.settings.notifications.events).forEach(
      ([key, value]) => {
        const control = document.getElementById(
          `alert-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`,
        );
        if (!control) return;
        control.addEventListener("change", () => {
          this.settings.notifications.events[key] = control.checked;
          this.saveSettings();
        });
      },
    );

    document.getElementById("preview-sound")?.addEventListener("click", () => {
      const audio = new Audio(this.settings.notifications.soundFile);
      audio.volume = 0.45;
      audio
        .play()
        .catch(() =>
          this.showToast("El navegador ha bloqueado la reproducción de audio."),
        );
    });
    document
      .getElementById("request-notifications")
      ?.addEventListener("click", async () => {
        if (!("Notification" in window))
          return this.showToast("Este navegador no admite notificaciones.");
        const permission = await Notification.requestPermission();
        const status = document.getElementById(
          "notification-permission-status",
        );
        if (status) status.textContent = `Permiso del navegador: ${permission}`;
        this.showToast(
          permission === "granted"
            ? "Notificaciones permitidas."
            : "No se ha concedido el permiso.",
        );
      });
    document
      .getElementById("test-camera")
      ?.addEventListener("click", async () => {
        const status = document.getElementById("privacy-permission-status");
        if (!this.settings.privacy.camera) {
          if (status)
            status.textContent =
              "Activa primero «Permitir uso de cámara» para comprobar el permiso.";
          return;
        }
        if (!navigator.mediaDevices?.getUserMedia) {
          if (status)
            status.textContent =
              "La cámara requiere un navegador compatible y un contexto seguro (HTTPS o localhost).";
          return;
        }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: true,
          });
          stream.getTracks().forEach((track) => track.stop());
          if (status)
            status.textContent =
              "Permiso de cámara concedido. La cámara se ha cerrado y no se ha tomado ninguna foto.";
        } catch (error) {
          if (status)
            status.textContent = `No se pudo acceder a la cámara: ${error.message}`;
        }
      });
    document.getElementById("test-location")?.addEventListener("click", () => {
      const status = document.getElementById("privacy-permission-status");
      if (!navigator.geolocation) {
        if (status)
          status.textContent = "Este navegador no admite geolocalización.";
        return;
      }
      navigator.geolocation.getCurrentPosition(
        () => {
          if (status)
            status.textContent =
              "Permiso de ubicación concedido. No se ha guardado tu posición.";
        },
        (error) => {
          if (status)
            status.textContent = `No se pudo acceder a la ubicación: ${error.message}`;
        },
        { enableHighAccuracy: false, timeout: 8000 },
      );
    });
    document
      .getElementById("share-contact-info")
      ?.addEventListener("click", async () => {
        try {
          const contacts = await navigator.contacts.select(["name", "email"], {
            multiple: false,
          });
          this.showToast(
            contacts.length
              ? "Contacto seleccionado. Todavía no se ha compartido ningún dato."
              : "No se seleccionó ningún contacto.",
          );
        } catch {
          this.showToast("No se pudo abrir el selector de contactos.");
        }
      });
    document.getElementById("clear-history")?.addEventListener("click", () => {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
      this.showToast("Historial de consultas borrado.");
    });
    document
      .getElementById("clear-cache")
      ?.addEventListener("click", async () => {
        if (!("caches" in window))
          return this.showToast(
            "La caché no está disponible en este navegador.",
          );
        const keys = await caches.keys();
        await Promise.all(
          keys
            .filter((key) => key.startsWith("remotebook-"))
            .map((key) => caches.delete(key)),
        );
        this.showToast(
          "Caché de RemoteBook limpiada. La aplicación volverá a guardar los recursos al navegar.",
        );
      });
    document
      .getElementById("open-audio-picker")
      ?.addEventListener("click", () => {
        this.openAudioPicker();
      });
  }

  async openAudioPicker() {
    try {
      this.personalMusicTracks = await this.audioStorage.getAllTracks();
    } catch (error) {
      console.error("No se pudo cargar la música personal:", error);
      this.personalMusicTracks = [];
    }

    this.renderAudioPicker();
  }

  renderAudioPicker() {
    this.audioPickerView.render({
      effects: this.audioModel.getAllEffects(),
      personalTracks: this.personalMusicTracks,
      settings: this.settings,
    });

    const overlay = document.getElementById("audio-picker-overlay");
    if (!overlay) return;

    // Cambiar de pestaña.
    overlay.querySelectorAll("[data-audio-tab]").forEach((button) => {
      button.addEventListener("click", () => {
        this.audioPickerView.activeTab = button.dataset.audioTab;
        this.renderAudioPicker();
      });
    });

    // Filtrar por categoría.
    overlay.querySelectorAll("[data-audio-category]").forEach((button) => {
      button.addEventListener("click", () => {
        this.audioPickerView.selectedCategory = button.dataset.audioCategory;
        this.renderAudioPicker();
      });
    });

    // Buscar canciones.
    const search = overlay.querySelector("#audio-music-search");

    search?.addEventListener("input", () => {
      const cursor = search.selectionStart;
      this.audioPickerView.searchText = search.value;
      this.renderAudioPicker();

      const newSearch = document.getElementById("audio-music-search");
      newSearch?.focus();
      newSearch?.setSelectionRange(cursor, cursor);
    });

    // Activar o desactivar música.
    overlay
      .querySelector("#audio-music-enabled")
      ?.addEventListener("change", (event) => {
        this.settings.audio.musicEnabled = event.target.checked;
        this.saveSettings();
        this.applyAudioSettings();
      });

    // Reproducción en bucle.
    overlay
      .querySelector("#audio-music-loop")
      ?.addEventListener("change", (event) => {
        this.settings.audio.loop = event.target.checked;
        this.saveSettings();
        this.audioManager.setMusicLoop(event.target.checked);
      });

    // Volumen de música.
    overlay
      .querySelector("#audio-music-volume")
      ?.addEventListener("input", (event) => {
        const volume = Number(event.target.value);

        this.settings.audio.volume = volume;
        this.audioManager.setMusicVolume(volume);

        const output = overlay.querySelector("#audio-volume-value");
        if (output) output.textContent = `${Math.round(volume * 100)}%`;

        this.settingsModel.save(this.settings);
      });

    // Acciones de canciones, efectos y música personal.
    overlay.querySelectorAll("[data-audio-action]").forEach((button) => {
      button.addEventListener("click", async () => {
        const action = button.dataset.audioAction;
        const id = button.dataset.audioId;

        try {
          switch (action) {
            case "close":
              this.audioPickerView.close();
              this.showSettings();
              break;

            case "preview-effect":
              await this.previewAudioEffect(id);
              break;

            case "select-effect":
              this.selectAudioEffect(id);
              break;

            case "preview-personal":
              await this.previewPersonalMusic(id);
              break;

            case "select-personal":
              await this.selectPersonalMusic(id);
              break;

            case "delete-personal":
              await this.deletePersonalMusic(id);
              break;
          }
        } catch (error) {
          console.error("Error en la gestión del audio:", error);
          this.showToast(error.message || "No se pudo completar la acción.");
        }
      });
    });

    // Importar archivos de audio personales.
    overlay
      .querySelector("#audio-personal-file")
      ?.addEventListener("change", async (event) => {
        const files = Array.from(event.target.files || []);

        for (const file of files) {
          try {
            await this.audioStorage.addTrack(file);
          } catch (error) {
            this.showToast(error.message);
          }
        }

        this.personalMusicTracks = await this.audioStorage.getAllTracks();
        this.renderAudioPicker();
      });
  }

  async previewAudioEffect(id) {
    const effect = this.audioModel.getEffectById(id);
    if (!effect) return;

    await this.audioManager.previewEffect(effect.path, {
      volume: 0.35,
      duration: 4000,
      fadeDuration: 500,
    });
  }

  selectAudioEffect(id) {
    const effect = this.audioModel.getEffectById(id);
    if (!effect) return;

    this.settings.audio.soundEffectId = effect.id;
    this.settings.notifications.soundEffectId = effect.id;

    this.saveSettings();
    this.renderAudioPicker();

    this.showToast(`Efecto seleccionado: ${effect.name}`);
  }

  async previewPersonalMusic(id) {
    const track = await this.audioStorage.getTrackById(id);
    if (!track?.blob) return;

    this.releasePersonalMusicUrl();
    this.personalMusicUrl = URL.createObjectURL(track.blob);

    await this.audioManager.previewMusic(this.personalMusicUrl, {
      volume: this.settings.audio.volume,
    });
  }

  async selectPersonalMusic(id) {
    const track = await this.audioStorage.getTrackById(id);
    if (!track?.blob) return;

    this.audioManager.stopMusic();
    this.releasePersonalMusicUrl();

    this.personalMusicUrl = URL.createObjectURL(track.blob);

    this.settings.audio.musicId = null;
    this.settings.audio.personalMusicId = track.id;

    this.saveSettings();
    this.applyAudioSettings();
    this.renderAudioPicker();

    this.showToast(`Música personal seleccionada: ${track.name}`);
  }

  async deletePersonalMusic(id) {
    await this.audioStorage.deleteTrack(id);

    if (this.settings.audio.personalMusicId === id) {
      this.settings.audio.personalMusicId = null;
      this.settings.audio.musicEnabled = false;
      this.audioManager.stopMusic();
      this.saveSettings();
    }

    this.personalMusicTracks = await this.audioStorage.getAllTracks();
    this.renderAudioPicker();

    this.showToast("Canción personal eliminada.");
  }

  releasePersonalMusicUrl() {
    if (this.personalMusicUrl) {
      URL.revokeObjectURL(this.personalMusicUrl);
      this.personalMusicUrl = null;
    }
  }

  async applyAudioSettings() {
    const audio = this.settings.audio;
    this.audioManager.setMusicVolume(audio.volume);
    this.audioManager.setMusicLoop(audio.loop);
    // Si la música personal está desactivada, detenerla.
    if (!audio.musicEnabled || !audio.personalMusicId) {
      this.audioManager.stopMusic();
      return;
    }
    try {
      const track = await this.audioStorage.getTrackById(audio.personalMusicId);
      if (!track?.blob) {
        this.audioManager.stopMusic();
        return;
      }
      this.releasePersonalMusicUrl();
      this.personalMusicUrl = URL.createObjectURL(track.blob);
      await this.audioManager.playMusic(this.personalMusicUrl, {
        volume: audio.volume,
        loop: audio.loop,
      });
    } catch (error) {
      console.error("No se pudo reproducir la música personal:", error);
      this.audioManager.stopMusic();
    }
  }

  toggleGenre(genre) {
    if (genre === "Todos") this.selectedGenres = [];
    else
      this.selectedGenres = this.selectedGenres.includes(genre)
        ? this.selectedGenres.filter((g) => g !== genre)
        : [...this.selectedGenres, genre];
    this.navigate("home");
  }

  setSearchMode(mode) {
    this.searchMode = mode === "AND" ? "AND" : "OR";
    this.navigate("home");
  }

  toggleCollection(bookId) {
    const book = this.books.find((b) => b.id === bookId);
    if (!book) return;
    if (this.collectionIds.includes(bookId)) {
      this.collectionIds = this.collectionIds.filter((id) => id !== bookId);
      this.notify(
        "collectionRemoved",
        "Libro retirado",
        `«${book.title}» se ha quitado de Mi biblioteca.`,
      );
    } else {
      if (this.collectionIds.length >= 10) {
        this.notify(
          "limitReached",
          "Biblioteca completa",
          "Has alcanzado el límite de 10 libros. Retira uno para añadir otro.",
        );
        return;
      }
      this.collectionIds.push(bookId);
      this.notify(
        "collectionAdded",
        "Libro guardado",
        `«${book.title}» se ha añadido a Mi biblioteca.`,
      );
    }
    this.saveCollectionIds();
    this.navigate("library", {
      bookId,
      returnTo: this.currentParams.returnTo ?? "home",
    });
  }

  translateCurrentView() {
    if (this.settings?.appearance?.language !== "en") return;
    const dictionary = {
      Configuración: "Settings",
      Inicio: "Home",
      "Mi biblioteca": "My library",
      Añadir: "Add",
      "Explorar catálogo": "Explore catalog",
      "Explorar por género": "Browse by genre",
      "Selecciona uno o varios géneros": "Select one or more genres",
      "Coincidencia:": "Match:",
      "OR · Cualquiera": "OR · Any",
      "AND · Todos": "AND · All",
      "Libros disponibles": "Available books",
      resultados: "results",
      "Ver todo ↓": "See all ↓",
      "Ver menos ↑": "See less ↑",
      "Ver información →": "View details →",
      "Mi biblioteca personal": "My personal library",
      "Tu colección de libros. Puedes guardar hasta 10 títulos.":
        "Your book collection. You can save up to 10 titles.",
      "Mi colección": "My collection",
      "Añadir un libro": "Add a book",
      "Guardar libro": "Save book",
      Cancelar: "Cancel",
      "← Volver": "← Back",
      "← Volver al catálogo": "← Back to catalog",
      Sinopsis: "Synopsis",
      "Información general": "General information",
      Estado: "Status",
      Editorial: "Publisher",
      "Fecha de publicación": "Publication date",
      "Número de páginas": "Number of pages",
      Idioma: "Language",
      "Géneros literarios": "Genres",
      Descripción: "Description",
      "Apariencia y diseño": "Appearance & design",
      "Personaliza cómo se muestra la aplicación.":
        "Customize how the app looks.",
      Tema: "Theme",
      "Claro · Azul y blanco": "Light · Blue and white",
      "Oscuro · Naranja y negro": "Dark · Orange and black",
      "Tamaño de fuente": "Font size",
      "Pequeño · 10–16 px": "Small · 10–16 px",
      "Mediano · 14–20 px": "Medium · 14–20 px",
      "Grande · 18–26 px": "Large · 18–26 px",
      Notificaciones: "Notifications",
      "Elige cuándo y cómo quieres recibir avisos.":
        "Choose when and how you receive alerts.",
      "Activar alertas": "Enable alerts",
      "Tipos de alertas": "Alert types",
      "Libro añadido correctamente": "Book added successfully",
      "Libro guardado en Mi biblioteca": "Book saved to My library",
      "Libro retirado de Mi biblioteca": "Book removed from My library",
      "Al abrir la ficha de un libro": "When opening a book detail",
      "Límite de 10 libros alcanzado": "10-book limit reached",
      "Sonidos de aviso": "Alert sounds",
      Sonido: "Sound",
      "▶ Escuchar sonido": "▶ Preview sound",
      "Permitir notificaciones": "Allow notifications",
      Vibración: "Vibration",
      "Activar horario de silencio": "Enable quiet hours",
      "Privacidad y permisos": "Privacy & permissions",
      "Controla los permisos que RemoteBook podrá solicitar cuando utilices una función.":
        "Control which permissions RemoteBook may request when you use a feature.",
      "Rendimiento, datos y almacenamiento": "Performance, data & storage",
      "Comportamiento y funciones": "Behavior & features",
      "Soporte e información legal": "Support & legal information",
      "Los cambios se guardan automáticamente en este dispositivo.":
        "Changes are saved automatically on this device.",
      Ayuda: "Help",
      "Canal de soporte pendiente de configurar":
        "Support channel to be configured",
      Versión: "Version",
      "Política de privacidad": "Privacy policy",
      "Términos y condiciones": "Terms and conditions",
      "Permitir uso de cámara": "Allow camera access",
      "Permitir seleccionar imágenes del dispositivo":
        "Allow selecting images from this device",
      "Guardar historial de libros consultados": "Save viewed-book history",
      "Permitir analítica de uso local": "Allow local usage analytics",
      "Permitir descargas en segundo plano": "Allow background downloads",
      "Descargar automáticamente libros de Mi biblioteca":
        "Automatically download books in My library",
      "Reproducción automática": "Autoplay",
      "Orden del catálogo": "Catalog order",
      "Unidades de medida": "Units of measurement",
      "Mostrar vista previa de contenido": "Show content preview",
      "Solo Wi-Fi": "Wi-Fi only",
      "Wi-Fi o datos móviles": "Wi-Fi or mobile data",
      "Busca libros y añádelos a tu colección personal.":
        "Find books and add them to your personal collection.",
      "Tu biblioteca está vacía": "Your library is empty",
      "Explora el catálogo, abre la ficha de un libro y pulsa «Añadir a mi biblioteca» para guardarlo aquí.":
        "Explore the catalog, open a book and select “Add to my library” to save it here.",
      "Pulsa un género para buscar libros relacionados":
        "Select a genre to find related books",
      "Añadir a mi biblioteca": "Add to my library",
      "Quitar de mi biblioteca": "Remove from my library",
      "Sin género asignado": "No genre assigned",
      "En mi biblioteca": "In my library",
      "En el catálogo": "In the catalog",
      Volver: "Back",
      "Mi perfil": "My profile",
      "Personaliza RemoteBook": "Customize RemoteBook",
      "Busca libros y añádelos a tu colección personal.":
        "Find books and add them to your personal collection.",
      "Calidad multimedia": "Media quality",
      "Gestión de caché": "Cache management",
      "Limpiar caché de la aplicación": "Clear app cache",
      "Borrar historial de consultas": "Clear viewing history",
      "Comprobar permiso de cámara": "Check camera permission",
      "Comprobar permiso de ubicación": "Check location permission",
      "Seleccionar contacto": "Select contact",
    };
    const root = document.getElementById("app");
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const original = node.nodeValue;
      const trimmed = original.trim();
      if (dictionary[trimmed])
        node.nodeValue = original.replace(trimmed, dictionary[trimmed]);
    });
    root.querySelectorAll(".nav-item small").forEach((label) => {
      const match = label.textContent.match(/^Mi biblioteca \((\d+\/10)\)$/);
      if (match) label.textContent = `My library (${match[1]})`;
    });
    root
      .querySelectorAll("input[placeholder], textarea[placeholder]")
      .forEach((input) => {
        const placeholders = {
          "Buscar por título o autor...": "Search by title or author...",
          "Introduce el título": "Enter the title",
          "Nombre del autor": "Author name",
          "Describe el contenido...": "Describe the content...",
        };
        if (placeholders[input.placeholder])
          input.placeholder = placeholders[input.placeholder];
      });
  }

  recordBookVisit(bookId) {
    if (!this.settings.privacy.history) return;
    try {
      const history = JSON.parse(
        localStorage.getItem(HISTORY_STORAGE_KEY) || "[]",
      );
      history.unshift({ id: bookId, date: new Date().toISOString() });
      localStorage.setItem(
        HISTORY_STORAGE_KEY,
        JSON.stringify(history.slice(0, 100)),
      );
    } catch (error) {
      console.warn("No se pudo guardar el historial:", error);
    }
  }

  isDoNotDisturb() {
    const dnd = this.settings.notifications.dnd;
    if (!dnd.enabled) return false;
    const now = new Date();
    const current = now.getHours() * 60 + now.getMinutes();
    const [sh, sm] = dnd.start.split(":").map(Number);
    const [eh, em] = dnd.end.split(":").map(Number);
    const start = sh * 60 + sm,
      end = eh * 60 + em;
    return start === end
      ? true
      : start < end
        ? current >= start && current < end
        : current >= start || current < end;
  }

  notify(event, title, message) {
    const config = this.settings.notifications;
    if (!config.enabled || !config.events[event] || this.isDoNotDisturb()) {
      return;
    }
    this.showToast(message);
    // Reproducir únicamente el efecto seleccionado.
    if (config.sound) {
      const effectId =
        this.settings.audio.soundEffectId || config.soundEffectId;
      const effect = this.audioModel.getEffectById(effectId);
      if (effect) {
        this.audioManager.previewEffect(effect.path, {
          volume: 0.35,
          loop: false,
          restart: true,
          duration: 3000,
          fadeDuration: 450,
        });
      }
    }
    if (config.vibration && navigator.vibrate) {
      navigator.vibrate([120, 60, 120]);
    }
    if ("Notification" in window && Notification.permission === "granted") {
      try {
        new Notification(title, {
          body: message,
          icon: "assets/images/remotebook-icono.png",
        });
      } catch (error) {
        console.warn("No se pudo mostrar la notificación:", error);
      }
    }
  }

  showToast(message) {
    document.querySelector(".remotebook-toast")?.remove();
    const toast = document.createElement("div");
    toast.className = "remotebook-toast";
    toast.setAttribute("role", "status");
    toast.textContent = message;
    document.body.appendChild(toast);
    window.setTimeout(() => toast.remove(), 3500);
  }
}
