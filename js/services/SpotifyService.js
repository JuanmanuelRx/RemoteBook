export default class SpotifyService {
  constructor() {
    this.cache = new Map();
    this.baseUrl = "https://open.spotify.com/oembed";
  }

  async getPlaylistMetadata(playlistUrl) {
    if (!playlistUrl) {
      throw new Error("No se ha proporcionado el enlace de Spotify.");
    }

    if (this.cache.has(playlistUrl)) {
      return this.cache.get(playlistUrl);
    }

    const endpoint = new URL(this.baseUrl);
    endpoint.searchParams.set("url", playlistUrl);

    const response = await fetch(endpoint);

    if (!response.ok) {
      throw new Error(
        `Spotify no ha podido recuperar la portada (${response.status}).`
      );
    }

    const data = await response.json();

    const metadata = {
      title: data.title || "",
      author: data.author_name || "",
      image: data.thumbnail_url || "",
      provider: "Spotify",
    };

    this.cache.set(playlistUrl, metadata);

    return metadata;
  }

  async getPlaylistArtwork(playlistUrl) {
    const metadata = await this.getPlaylistMetadata(playlistUrl);
    return metadata.image;
  }
}
