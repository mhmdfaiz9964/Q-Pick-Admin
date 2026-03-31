import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyAH63mFxnXyTpBGz1bFBcimMiuCs7Tdjio",
  authDomain: "qpick-424709.firebaseapp.com",
  projectId: "qpick-424709",
  storageBucket: "qpick-424709.appspot.com",
  messagingSenderId: "985973470053",
  appId: "1:985973470053:web:4a340281f37c63431ea78c"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
