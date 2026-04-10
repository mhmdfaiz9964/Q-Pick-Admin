import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyBPln0XKVJITrW2xiiwygwSlnH5CjvCTmE",
  authDomain: "q-pick-31ea1.firebaseapp.com",
  projectId: "q-pick-31ea1",
  storageBucket: "q-pick-31ea1.firebasestorage.app",
  messagingSenderId: "994096310639",
  appId: "1:994096310639:web:4a340281f37c6431ea78c",
  databaseURL: "https://q-pick-31ea1-default-rtdb.firebaseio.com"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const rtdb = getDatabase(app);

export { app, auth, db, storage, rtdb };
