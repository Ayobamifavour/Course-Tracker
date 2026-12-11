import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDfZvKcAkgy8CiklY3wYhkjgyF1bA8X6P4",
  authDomain: "course-tracker-cb8ab.firebaseapp.com",
  projectId: "course-tracker-cb8ab",
  storageBucket: "course-tracker-cb8ab.firebasestorage.app",
  messagingSenderId: "718521323790",
  appId: "1:718521323790:web:630fd804b39d9bb92b075f"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);