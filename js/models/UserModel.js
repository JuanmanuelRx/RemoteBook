export default class UserModel {
  static getProviderData(authUser = {}) {
    return authUser.providerData?.find(
      (provider) => provider.displayName || provider.photoURL
    ) || {};
  }

  static createProfile(data = {}, authUser = {}) {
    const provider = this.getProviderData(authUser);

    const fullName =
      data.fullName ||
      authUser.displayName ||
      provider.displayName ||
      "";

    const email = authUser.email || data.email || "";

    const nickname =
      data.nickname ||
      fullName.trim().split(/\s+/)[0] ||
      email.split("@")[0] ||
      "";

    return {
      uid: authUser.uid || data.uid || "",
      email,

      nickname,
      fullName: fullName.trim(),
      name: fullName.trim(),

      photoURL:
        authUser.photoURL ||
        provider.photoURL ||
        data.photoURL ||
        "assets/images/default-avatar.png",

      hasCustomPhoto: Boolean(data.hasCustomPhoto),

      age: data.age ? Number(data.age) : null,
      profession: data.profession || "",
      bio: data.bio || "",

      country: data.country || "",
      countryCode: data.countryCode || "",

      province: data.province || "",
      regionCode: data.regionCode || "",
      regionType: data.regionType || "",

      city: data.city || "",
      cityId: data.cityId || "",

      contentTypes: data.contentTypes || [],
      favoriteGenres: data.favoriteGenres || [],
      musicGenres: data.musicGenres || [],

      newsletter: Boolean(data.newsletter),
    };
  }

  static fromFirebase(authUser, profile = {}) {
    const provider = this.getProviderData(authUser);

    const fullName =
      profile.fullName ||
      authUser.displayName ||
      provider.displayName ||
      "";

    return {
      ...profile,

      uid: authUser.uid,
      email: authUser.email || profile.email || "",

      fullName,
      name: fullName,

      nickname:
        profile.nickname ||
        fullName.trim().split(/\s+/)[0] ||
        "",

      photoURL:
        profile.photoURL ||
        authUser.photoURL ||
        provider.photoURL ||
        "assets/images/default-avatar.png",

      age: profile.age ?? null,
      profession: profile.profession || "",
      bio: profile.bio || "",

      country: profile.country || "",
      countryCode: profile.countryCode || "",

      province: profile.province || "",
      regionCode: profile.regionCode || "",
      regionType: profile.regionType || "",

      city: profile.city || "",
      cityId: profile.cityId || "",

      contentTypes: Array.isArray(profile.contentTypes)
        ? profile.contentTypes
        : [],

      favoriteGenres: Array.isArray(profile.favoriteGenres)
        ? profile.favoriteGenres
        : [],

      musicGenres: Array.isArray(profile.musicGenres)
        ? profile.musicGenres
        : [],

      hasCustomPhoto: Boolean(profile.hasCustomPhoto),
      newsletter: Boolean(profile.newsletter),
    };
  }
}