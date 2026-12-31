
const API = "https://countriesnow.space/api/v0.1";

const CUSTOM_REGIONS = {
  JP: [
    {
      code: "CUSTOM:KANSAI",
      name: "Kansai",
      cities: [
        "Kioto", "Osaka", "Nara", "Kobe",
        "Wakayama", "Otsu", "Himeji",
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

function normalize(value = "") {
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLocaleLowerCase();
}

function makeCityCode(regionCode, city) {
  const slug = normalize(city)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return `${regionCode}:${slug}`;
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
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`Error consultando ubicaciones: ${response.status}`);
    }

    const result = await response.json();

    if (result.error) {
      throw new Error(result.msg || "No se pudieron cargar las ubicaciones.");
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
    })).filter((item) => item.code && item.name)
      .sort((a, b) => a.name.localeCompare(b.name, "es"));

    return this.countries;
  }

  async findCountry(value) {
    if (!value) return null;

    const countries = await this.getCountries();
    const search = normalize(value);

    return countries.find((country) =>
      country.code.toUpperCase() === String(value).toUpperCase()
      || normalize(country.name) === search
    ) || null;
  }

  async getRegions(countryCode) {
    if (!countryCode) return [];

    const code = countryCode.toUpperCase();

    if (this.regionCache.has(code)) {
      return this.regionCache.get(code);
    }

    const country = (await this.getCountries())
      .find((item) => item.code.toUpperCase() === code);

    if (!country) return [];

    const data = await this.request(
      `${API}/countries/states/q?country=${encodeURIComponent(country.name)}`
    );

    const administrativeRegions = (data.states || []).map((region) => ({
      code: region.state_code || makeCityCode(code, region.name),
      name: region.name,
      type: "administrative",
    }));

    const customRegions = (CUSTOM_REGIONS[code] || []).map((region) => ({
      code: region.code,
      name: region.name,
      type: "geographical",
    }));

    // Las regiones geográficas complementan las administrativas.
    const regions = [
      ...administrativeRegions,
      ...customRegions.filter((custom) =>
        !administrativeRegions.some(
          (item) => normalize(item.name) === normalize(custom.name)
        )
      ),
    ].sort((a, b) => a.name.localeCompare(b.name, "es"));

    this.regionCache.set(code, regions);
    return regions;
  }

  async getCities(countryCode, regionCode) {
    if (!countryCode || !regionCode) return [];

    const cacheKey = `${countryCode}:${regionCode}`;

    if (this.cityCache.has(cacheKey)) {
      return this.cityCache.get(cacheKey);
    }

    const customRegion = (CUSTOM_REGIONS[countryCode.toUpperCase()] || [])
      .find((region) => region.code === regionCode);

    if (customRegion) {
      const cities = customRegion.cities.map((name) => ({
        id: makeCityCode(regionCode, name),
        name,
      }));

      this.cityCache.set(cacheKey, cities);
      return cities;
    }

    const country = (await this.getCountries())
      .find((item) => item.code.toUpperCase() === countryCode.toUpperCase());

    if (!country) return [];

    const regions = await this.getRegions(countryCode);
    const region = regions.find((item) => item.code === regionCode);

    if (!region) return [];

    const data = await this.request(`${API}/countries/state/cities`, {
      method: "POST",
      body: JSON.stringify({
        country: country.name,
        state: region.name,
      }),
    });

    const cities = (Array.isArray(data) ? data : [])
      .map((name) => ({
        id: makeCityCode(regionCode, name),
        name,
      }))
      .sort((a, b) => a.name.localeCompare(b.name, "es"));

    this.cityCache.set(cacheKey, cities);
    return cities;
  }

  async findRegion(countryCode, regionName) {
    if (!regionName) return null;

    const regions = await this.getRegions(countryCode);
    const search = normalize(regionName);

    return regions.find((region) =>
      normalize(region.name) === search
    ) || null;
  }

  async findCity(countryCode, regionCode, cityName) {
    if (!cityName) return null;

    const cities = await this.getCities(countryCode, regionCode);
    const search = normalize(cityName);

    return cities.find((city) =>
      normalize(city.name) === search
    ) || null;
  }
}
