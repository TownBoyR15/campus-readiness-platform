import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCAhXh1SZKeIbnyg0eLzlhgIqmKUHRK-d8",
  authDomain: "campus-readiness-platform.firebaseapp.com",
  projectId: "campus-readiness-platform",
  storageBucket: "campus-readiness-platform.firebasestorage.app",
  messagingSenderId: "319982746208",
  appId: "1:319982746208:web:763128347fc70e42952105",
  measurementId: "G-H6PFPHGT0K"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export default app;