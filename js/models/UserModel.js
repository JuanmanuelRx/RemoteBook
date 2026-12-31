export default class UserModel {
  static createProfile(data = {}, authUser = {}) {
    return {
      uid: authUser.uid || data.uid || "",
      email: authUser.email || data.email || "",

      nickname: String(data.nickname || "").trim(),
      fullName: String(data.fullName || "").trim(),
      name: String(data.fullName || "").trim(),

      hasCustomPhoto: Boolean(data.hasCustomPhoto),
      age: data.age ? Number(data.age) : null,
      profession: data.profession || "",
      bio: String(data.bio || "").trim(),

      country: data.country || "",
      countryCode: data.countryCode || "",

      province: data.province || "",
      regionCode: data.regionCode || "",
      regionType: data.regionType || "",

      city: data.city || "",
      cityId: data.cityId || "",

      contentTypes: Array.isArray(data.contentTypes) ? data.contentTypes : [],
      favoriteGenres: Array.isArray(data.favoriteGenres) ? data.favoriteGenres : [],
      musicGenres: Array.isArray(data.musicGenres) ? data.musicGenres : [],

      newsletter: Boolean(data.newsletter),

      createdAt: data.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  static fromFirebase(authUser, profile = {}) {
    return {
      ...profile,

      uid: authUser.uid,
      email: authUser.email || profile.email || "",

      fullName: profile.fullName || authUser.displayName || "",
      name: profile.fullName || authUser.displayName || "",
      nickname: profile.nickname || "",

      countryCode: profile.countryCode || "",
      regionCode: profile.regionCode || "",
      regionType: profile.regionType || "",
      cityId: profile.cityId || "",

      contentTypes: Array.isArray(profile.contentTypes)
        ? profile.contentTypes : [],

      favoriteGenres: Array.isArray(profile.favoriteGenres)
        ? profile.favoriteGenres : [],

      musicGenres: Array.isArray(profile.musicGenres)
        ? profile.musicGenres : [],

      hasCustomPhoto: Boolean(profile.hasCustomPhoto),
      photoURL: "assets/images/default-avatar.png",
    };
  }
}
