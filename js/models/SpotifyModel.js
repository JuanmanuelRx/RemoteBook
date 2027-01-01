export const SPOTIFY_PLAYLISTS = [
  {
    id: "6lymYfy6GzG5th7W4IR8lZ",
    genre: "Balada",
    station: "EMOTION 98.3",
    description: "Baladas y sonidos románticos.",
    url: "https://open.spotify.com/playlist/6lymYfy6GzG5th7W4IR8lZ",
  },
  {
    id: "7oUWNF228P51kGBlvoIHV5",
    genre: "Hip Hop",
    station: "VCRR",
    description: "Hip hop y rap.",
    url: "https://open.spotify.com/playlist/7oUWNF228P51kGBlvoIHV5",
  },
  {
    id: "37i9dQZF1DWW3zGGXBB1qW",
    genre: "Pop electrónico",
    station: "Flash FM",
    description: "Pop electrónico y sonidos actuales.",
    url: "https://open.spotify.com/playlist/37i9dQZF1DWW3zGGXBB1qW",
  },
  {
    id: "37i9dQZF1DXaWImNAzqnz6",
    genre: "Rock",
    station: "V-Rock",
    description: "Selección de rock.",
    url: "https://open.spotify.com/playlist/37i9dQZF1DXaWImNAzqnz6",
  },
  {
    id: "37i9dQZF1DWXTWbz68EG90",
    genre: "Salsa",
    station: "Radio La Ola",
    description: "Ritmos latinos y salsa.",
    url: "https://open.spotify.com/playlist/37i9dQZF1DWXTWbz68EG90",
  },
  {
    id: "19GoZHrB77vQVx9mGM8lCz",
    genre: "Country",
    station: "Back Country Radio",
    description: "Música country.",
    url: "https://open.spotify.com/playlist/19GoZHrB77vQVx9mGM8lCz",
  },
  {
    id: "4w7lVZGgZk8axpX0yW23Ua",
    genre: "Tech House / Deep House",
    station: "CircoLoco Records Radio",
    description: "House, electrónica y sonidos de club.",
    url: "https://open.spotify.com/playlist/4w7lVZGgZk8axpX0yW23Ua",
  },
  {
    id: "0HCLhHWOz5zgEhbToo92hf",
    genre: "Pop latino",
    station: "Cocoteo FM",
    description: "Pop latino y ritmos urbanos.",
    url: "https://open.spotify.com/playlist/0HCLhHWOz5zgEhbToo92hf",
  },
  {
    id: "5785tPMzDsgjv0K0K9nbzA",
    genre: "Trap",
    station: "Dirty South Classics",
    description: "Trap y sonidos del sur.",
    url: "https://open.spotify.com/playlist/5785tPMzDsgjv0K0K9nbzA",
  },
  {
    id: "4o2xYusLZOiuUrny5Oo6Mr",
    genre: "Blues",
    station: "Gloriana Blues Radio",
    description: "Blues clásico y contemporáneo.",
    url: "https://open.spotify.com/playlist/4o2xYusLZOiuUrny5Oo6Mr",
  },
  {
    id: "37i9dQZF1DX2esb8L2ZuIN",
    genre: "R&B contemporáneo",
    station: "Honey FM",
    description: "R&B y soul contemporáneo.",
    url: "https://open.spotify.com/playlist/37i9dQZF1DX2esb8L2ZuIN",
  },
  {
    id: "0cPbFXNeNZKQLFN7BVBVCv",
    genre: "Jazz",
    station: "Leonida Jazz Radio",
    description: "Jazz y música instrumental.",
    url: "https://open.spotify.com/playlist/0cPbFXNeNZKQLFN7BVBVCv",
  },
  {
    id: "6fTBs3s5WDerUR5rjNI5FM",
    genre: "Reggae / Dub",
    station: "Radio On-U",
    description: "Reggae, dub y sonidos jamaicanos.",
    url: "https://open.spotify.com/playlist/6fTBs3s5WDerUR5rjNI5FM",
  },
  {
    id: "37i9dQZF1DXdGIiMhKyPsA",
    genre: "Dance-pop / Indie",
    station: "Stockyard FM",
    description: "Dance-pop y música indie.",
    url: "https://open.spotify.com/playlist/37i9dQZF1DXdGIiMhKyPsA",
  },
  {
    id: "37i9dQZF1DX5PWb8VgtRes",
    genre: "Música clásica",
    station: "Symphony FM",
    description: "Grandes composiciones clásicas.",
    url: "https://open.spotify.com/playlist/37i9dQZF1DX5PWb8VgtRes",
  },
  {
    id: "5nnHj0b1tQMOtSnj1hCGcY",
    genre: "Heavy Metal",
    station: "The Chamber 106.6",
    description: "Heavy metal y sonidos contundentes.",
    url: "https://open.spotify.com/playlist/5nnHj0b1tQMOtSnj1hCGcY",
  },
  {
    id: "37i9dQZF1DWX5C5DqVMcOk",
    genre: "Pop 80 / Synth-pop",
    station: "Vice City FM",
    description: "Pop de los 80 y sintetizadores.",
    url: "https://open.spotify.com/playlist/37i9dQZF1DWX5C5DqVMcOk",
  },
  {
    id: "1tX1sccxYdY99DU4mwwYga",
    genre: "Afro-Pop",
    station: "AfroBank FM",
    description: "Afro-pop y ritmos africanos.",
    url: "https://open.spotify.com/playlist/1tX1sccxYdY99DU4mwwYga",
  },
];

export default class SpotifyModel {
  getAllPlaylists() {
    return [...SPOTIFY_PLAYLISTS];
  }

  getPlaylistById(id) {
    return SPOTIFY_PLAYLISTS.find((playlist) => playlist.id === id) || null;
  }

  getGenres() {
    return [...new Set(SPOTIFY_PLAYLISTS.map((item) => item.genre))];
  }

  getPlaylistsByGenre(genre) {
    if (!genre || genre === "Todos") {
      return this.getAllPlaylists();
    }

    return SPOTIFY_PLAYLISTS.filter(
      (playlist) => playlist.genre === genre
    );
  }
}
