import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyBdiPzWWiO4RETDsgedAPArSZ1krRxib2M",
  authDomain: "tw-super-social.firebaseapp.com",
  databaseURL: "https://tw-super-social-default-rtdb.firebaseio.com",
  projectId: "tw-super-social",
  storageBucket: "tw-super-social.firebasestorage.app",
  messagingSenderId: "520688178702",
  appId: "1:520688178702:web:e708ba705e754ba2c5ce5f",
  measurementId: "G-F7PTG3S9X9"
};

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

const auth = getAuth(app);
const database = getDatabase(app);

export { app, auth, database };
