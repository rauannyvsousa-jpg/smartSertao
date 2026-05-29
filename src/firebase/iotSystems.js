import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc
} from "firebase/firestore";

import { db } from "./db";

const COLLECTION = "iotSystems";

export const getSystems = async () => {

  const querySnapshot = await getDocs(
    collection(db, COLLECTION)
  );

  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};

export const createSystem = async (data) => {
  return await addDoc(
    collection(db, COLLECTION),
    data
  );
};

export const updateSystem = async (id, data) => {
  return await updateDoc(
    doc(db, COLLECTION, id),
    data
  );
};

export const deleteSystem = async (id) => {
  return await deleteDoc(
    doc(db, COLLECTION, id)
  );
};