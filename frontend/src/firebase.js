// ✅ firebase.js
// SETUP:
// 1. https://console.firebase.google.com → Add project
// 2. Authentication → Get Started → Google → Enable
// 3. Project Settings → General → Your apps → </> Web → firebaseConfig copy karo
// 4. Neeche apni values paste karo

import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAHvAPd30yX4a3OuBC1ms35L1vYyN09h6Q",
  authDomain: "uizbloom.firebaseapp.com",
  projectId: "uizbloom",
  storageBucket: "uizbloom.firebasestorage.app",
  messagingSenderId: "382845692879",
  appId: "1:382845692879:web:5c6c92eced784bc86880ba",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();

// Har baar Google account selection popup dikhega
provider.setCustomParameters({ prompt: "select_account" });