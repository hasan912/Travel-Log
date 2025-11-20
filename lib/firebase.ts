import { initializeApp, getApps } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: "AIzaSyBzzquW6IA6GKjjdCeBfCk2TphqOxr9Fkc",
  authDomain: "travel-log-eba9b.firebaseapp.com",
  projectId: "travel-log-eba9b",
  storageBucket: "travel-log-eba9b.firebasestorage.app",
  messagingSenderId: "226399838146",
  appId: "1:226399838146:web:db55867a849098dfd6005b",
  measurementId: "G-10F179TLP8"
}

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]

export const auth = getAuth(app)
export const db = getFirestore(app)
export const storage = getStorage(app)
export default app
