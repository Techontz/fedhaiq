import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyCP-Fji5Zvb21TrWq85HZbPI7-S56olJLw",
  authDomain: "trading-app-bbbb2.firebaseapp.com",
  projectId: "trading-app-bbbb2",
  storageBucket: "trading-app-bbbb2.firebasestorage.app",
  messagingSenderId: "254945627617",
  appId: "1:254945627617:web:3775f16586fcc96b0716a0",
  measurementId: "G-6EC0DHVBD6"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

// Analytics only in browsers that support it
isSupported().then((supported) => {
  if (supported) {
    getAnalytics(app);
  }
});