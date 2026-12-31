const API = "https://countriesnow.space/api/v0.1";
const CUSTOM_REGIONS = {
  JP: [
    {
      code: "CUSTOM:KANSAI",
      name: "Kansai",
      cities: [
        "Kioto", "Kyoto", "Osaka", "Nara",
        "Kobe", "Wakayama", "Otsu", "Himeji",
      ],
    },
  ],
  KR: [
    {
      code: "CUSTOM:YEONGNAM",
      name: "Yeongnam",
      cities: [
        "Gyeongju", "Busan", "Daegu", "Ulsan",
        "Changwon", "Pohang", "Andong",
      ],
    },
  ],
};

const REGION_ALIASES = {
  ES: {
    "madrid": "Comunidad de Madrid",
  },
  PL: {
    "pequena polonia": "Małopolskie",
    "malopolska": "Małopolskie",
    "cracovia": "Małopolskie",
  },
};

const CITY_ALIASES = {
  "cracovia": "Kraków",
  "kioto": "Kyoto",
};

export function normalizeLocation(value = "") {
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLocaleLowerCase();
}

export default class LocationService {
  constructor() {
    this.countries = [];
    this.regionCache = new Map();
    this.cityCache = new Map();
  }

  async request(url, options = {}) {
    const response = await fetch(url, {
      ...options,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
    if (!response.ok) {
      throw new Error(`Error de ubicaciones: HTTP ${response.status}`);
    }
    const result = await response.json();
    if (result.error) {
      throw new Error(result.msg || "No se pudieron cargar los datos.");
    }
    return result.data;
  }

  async getCountries() {
    if (this.countries.length) return this.countries;
    const data = await this.request(`${API}/countries/iso`);
    this.countries = data.map((item) => ({
      code: item.Iso2 || item.iso2,
      iso3: item.Iso3 || item.iso3 || "",
      name: item.name || item.country,
    }))
      .filter((item) => item.code && item.name)
      .sort((a, b) => a.name.localeCompare(b.name, "es"));
    return this.countries;
  }

  async getRegions(countryCode) {
    const code = countryCode?.toUpperCase();
    if (!code) return [];

    if (this.regionCache.has(code)) {
      return this.regionCache.get(code);
    }

    const country = (await this.getCountries())
      .find((item) => item.code.toUpperCase() === code);

    if (!country) return [];

    const data = await this.request(
      `${API}/countries/states/q?country=${encodeURIComponent(country.name)}`
    );

    const administrative = (data.states || []).map((item) => ({
      code: item.state_code || `${code}:${normalizeLocation(item.name)}`,
      name: item.name,
      type: "administrative",
    }));

    const custom = (CUSTOM_REGIONS[code] || []).map((item) => ({
      code: item.code,
      name: item.name,
      type: "geographical",
    }));

    const regions = [
      ...administrative,
      ...custom.filter((item) =>
        !administrative.some(
          (region) =>
            normalizeLocation(region.name) === normalizeLocation(item.name)
        )
      ),
    ].sort((a, b) => a.name.localeCompare(b.name, "es"));
    this.regionCache.set(code, regions);
    return regions;
  }

  async getCities(countryCode, regionCode) {
    const code = countryCode?.toUpperCase();
    if (!code || !regionCode) return [];

    const key = `${code}:${regionCode}`;

    if (this.cityCache.has(key)) {
      return this.cityCache.get(key);
    }

    const custom = (CUSTOM_REGIONS[code] || [])
      .find((item) => item.code === regionCode);

    if (custom) {
      const cities = custom.cities
        .map((name) => ({
          id: `${regionCode}:${normalizeLocation(name)}`,
          name,
        }));
      this.cityCache.set(key, cities);
      return cities;
    }

    const country = (await this.getCountries())
      .find((item) => item.code.toUpperCase() === code);
    const regions = await this.getRegions(code);
    const region = regions.find((item) => item.code === regionCode);
    if (!country || !region) return [];
    const data = await this.request(
      `${API}/countries/state/cities`,
      {
        method: "POST",
        body: JSON.stringify({
          country: country.name,
          state: region.name,
        }),
      }
    );

    const cities = (Array.isArray(data) ? data : [])
      .map((name) => ({
        id: `${regionCode}:${normalizeLocation(name)}`,
        name,
      }))
      .sort((a, b) => a.name.localeCompare(b.name, "es"));
    this.cityCache.set(key, cities);
    return cities;
  }

  async findCountry(value) {
    const countries = await this.getCountries();
    const search = normalizeLocation(value);
    return countries.find((item) =>
      item.code.toUpperCase() === String(value).toUpperCase() ||
      normalizeLocation(item.name) === search
    ) || null;
  }

  async findRegion(countryCode, name) {
    const regions = await this.getRegions(countryCode);
    const search = normalizeLocation(name);
    let result = regions.find(
      (item) => normalizeLocation(item.name) === search
    );
    if (!result) {
      const alias = REGION_ALIASES[countryCode]?.[search];
      if (alias) {
        result = regions.find(
          (item) => normalizeLocation(item.name) === normalizeLocation(alias)
        );
      }
    }
    return result || null;
  }

  async findCity(countryCode, regionCode, name) {
    const cities = await this.getCities(countryCode, regionCode);
    const search = normalizeLocation(name);
    let result = cities.find(
      (item) => normalizeLocation(item.name) === search
    );
    if (!result && CITY_ALIASES[search]) {
      result = cities.find(
        (item) =>
          normalizeLocation(item.name) ===
          normalizeLocation(CITY_ALIASES[search])
      );
    }
    return result || null;
  }
}