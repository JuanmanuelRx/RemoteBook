
import { db } from "../config/firebaseConfig.js";

import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

import UserModel from "../models/UserModel.js";

export default class UserService {
  constructor() {
    this.collectionName = "users";
  }

  getUserReference(uid) {
    if (!uid) throw new Error("No se ha proporcionado un UID.");
    return doc(db, this.collectionName, uid);
  }

  async createUserProfile(authUser, data) {
    const reference = this.getUserReference(authUser.uid);

    const profile = UserModel.createProfile(data, authUser);

    await setDoc(reference, {
      ...profile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    return profile;
  }

  async getUserProfile(uid) {
    const reference = this.getUserReference(uid);
    const snapshot = await getDoc(reference);

    if (!snapshot.exists()) return null;

    return snapshot.data();
  }

  async getCurrentUserProfile(authUser) {
    if (!authUser) return null;

    const profile = await this.getUserProfile(authUser.uid);

    return UserModel.fromFirebase(authUser, profile || {});
  }

  async updateUserProfile(uid, data) {
    const reference = this.getUserReference(uid);

    await updateDoc(reference, {
      ...data,
      updatedAt: serverTimestamp()
    });

    return this.getUserProfile(uid);
  }
}
