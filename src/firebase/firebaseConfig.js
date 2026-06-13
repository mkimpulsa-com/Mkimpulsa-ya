import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDsrCUbuZ3b3a5dgqjNOfj9yXaisaVShEY",
  authDomain: "mkimpulsaya-c0128.firebaseapp.com",
  projectId: "mkimpulsaya-c0128",
  storageBucket: "mkimpulsaya-c0128.firebasestorage.app",
  messagingSenderId: "1252896036",
  appId: "1:1252896036:web:b1a569f85b58e7905717b1",
  measurementId: "G-VJH71QE0ZD"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Export Firebase methods
export { signInWithPopup, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword, collection, addDoc, serverTimestamp };
