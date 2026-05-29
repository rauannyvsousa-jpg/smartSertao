import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc
} from "firebase/firestore";

import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
} from "firebase/auth";

import { db } from "../firebase/db";
import { app } from "../firebase/config";

// =========================
// AUTH
// =========================

const auth = getAuth(app);

// =========================
// ENTITY FACTORY
// =========================

const createEntity = (collectionName) => ({

  // =========================
  // LIST
  // =========================

  async list() {

    const querySnapshot = await getDocs(
      collection(db, collectionName)
    );

    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  },

  // =========================
  // CREATE
  // =========================

  async create(data) {

    const docRef = await addDoc(
      collection(db, collectionName),
      data
    );

    return {
      id: docRef.id,
      ...data
    };
  },

  // =========================
  // UPDATE
  // =========================

  async update(id, data) {

    await updateDoc(
      doc(db, collectionName, id),
      data
    );
  },

  // =========================
  // DELETE
  // =========================

  async delete(id) {

    await deleteDoc(
      doc(db, collectionName, id)
    );
  },
});

// =========================
// BASE44 COMPAT LAYER
// =========================

export const base44 = {

  // =========================
  // AUTH
  // =========================

  auth: {

    async loginViaEmailPassword(email, password) {

      return await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
    },

    async register(email, password) {

      return await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
    },

    async logout() {

      return await signOut(auth);
    },
  },

  // =========================
  // ENTITIES
  // =========================

  entities: {

    Planting: createEntity("plantings"),

    IoTSystem: createEntity("iotSystems"),
  },
};