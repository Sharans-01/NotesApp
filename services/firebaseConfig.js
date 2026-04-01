// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA6ZjRbtR7TUVmpEExauks_CzopBFaz7rI",
  authDomain: "notes-c099f.firebaseapp.com",
  projectId: "notes-c099f",
  storageBucket: "notes-c099f.firebasestorage.app",
  messagingSenderId: "41198592370",
  appId: "1:41198592370:web:b9765fb69ed6236a5dbdeb"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);