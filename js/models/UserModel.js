export default class UserModel {
  static createProfile(data = {}, authUser = {}) {
    return {
      uid: authUser.uid || data.uid || "",
      email: authUser.email || data.email || "",
      nickname: String(data.nickname || "").trim(),
      fullName: String(data.fullName || "").trim(),
      name: String(data.fullName || "").trim(),
      photoURL: data.photoURL || authUser.photoURL || "assets/images/default-avatar.png",
      age: data.age ? Number(data.age) : null,
      profession: data.profession || "",
      bio: String(data.bio || "").trim(),
      country: data.country || "",
      province: data.province || "",
      city: data.city || "",
      contentTypes: Array.isArray(data.contentTypes) ? data.contentTypes : [],
      favoriteGenres: Array.isArray(data.favoriteGenres) ? data.favoriteGenres : [],
      musicGenres: Array.isArray(data.musicGenres) ? data.musicGenres : [],
      newsletter: Boolean(data.newsletter),
      createdAt: data.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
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
      photoURL: profile.photoURL || authUser.photoURL || "assets/images/default-avatar.png"
    };
  }
}
