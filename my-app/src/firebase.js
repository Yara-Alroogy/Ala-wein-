import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAhihbS3ko3SXsF75h4kQrTyNR_os6I1MQ",
  authDomain: "ala-wein-d8a5d.firebaseapp.com",
  projectId: "ala-wein-d8a5d",
  storageBucket: "ala-wein-d8a5d.firebasestorage.app",
  messagingSenderId: "431117830959",
  appId: "1:431117830959:web:ceff240d60ef84e5342fda",
  measurementId: "G-5PFG311NYK"
};
const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
