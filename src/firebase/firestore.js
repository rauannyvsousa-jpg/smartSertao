import {
  getFirestore,
  collection,
  addDoc,
  getDocs
} from "firebase/firestore";

import { app } from "./config";

const db = getFirestore(app);

export const saveIoTSystem = async (data) => {
  return await addDoc(collection(db, "iotSystems"), data);
};

export const getIoTSystems = async () => {
  const querySnapshot = await getDocs(collection(db, "iotSystems"));

  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};
