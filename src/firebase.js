// Import Firebase
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAf16NS6guc5x1LbKtBiZY6tYJtDPnQxcI",
  authDomain: "ticket-e8753.firebaseapp.com",
  projectId: "ticket-e8753",
  storageBucket: "ticket-e8753.firebasestorage.app",
  messagingSenderId: "127244715007",
  appId: "1:127244715007:web:f4201f2081fe2de2c9ddca",
  measurementId: "G-6EGSNGVMYK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);
