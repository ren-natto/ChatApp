import { initializeApp } from "firebase/app";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  type CollectionReference,
  type DocumentData,
} from "firebase/firestore";

import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  signInWithEmailAndPassword,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBIHL4ozqbx-m4wmL7s22ATs7uzvROMl6M",
  authDomain: "pbpp-7cfc6.firebaseapp.com",
  projectId: "pbpp-7cfc6",
  storageBucket: "pbpp-7cfc6.firebasestorage.app",
  messagingSenderId: "411476342482",
  appId: "1:411476342482:android:de8be99c34d31505339f0b",
};

// Initialize
const app = initializeApp(firebaseConfig);

// Export langsung agar tidak double declare
export const auth = getAuth(app);
export const db = getFirestore(app);

// Firestore messages collection
export const messagesCollection =
  collection(db, "messages") as CollectionReference<DocumentData>;

export const storage = getStorage(app);

// Export utilitas Firebase lainnya
export {
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  signInAnonymously,
  onAuthStateChanged,
  signInWithEmailAndPassword,
};

export { ref, uploadBytes, getDownloadURL };
