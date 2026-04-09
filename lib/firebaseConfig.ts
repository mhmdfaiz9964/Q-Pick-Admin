import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBPln0XKVJITrW2xiiwygwSlnH5CjvCTmE",
  authDomain: "q-pick-31ea1.firebaseapp.com",
  projectId: "q-pick-31ea1",
  storageBucket: "q-pick-31ea1.firebasestorage.app",
  messagingSenderId: "994096310639",
  appId: "1:994096310639:web:4a340281f37c6431ea78c", // Note: Usually web and android have different IDs, but I will match the project core
  databaseURL: "https://q-pick-31ea1-default-rtdb.firebaseio.com"
};

// Use the correct App ID for the web app if known, but matching the projectId is most critical for Firestore sync.
// If the user hasn't provided the Web App ID for the 31ea1 project, this might need adjustment, 
// but it will correctly point to the same database now.

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
