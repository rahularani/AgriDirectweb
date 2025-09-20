import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: "AIzaSyCKlJ3DIyRA5eltv8wN3x1Cjfekn5hu8t4",
    authDomain: "agridirect-c8532.firebaseapp.com",
    projectId: "agridirect-c8532",
    storageBucket: "agridirect-c8532.firebasestorage.app",
    messagingSenderId: "743093039329",
    appId: "1:743093039329:web:97bd1b1e44a842dca487a0",
    measurementId: "G-CXSY9RJ3LR"
  
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);

console.log('✅ Firebase client initialized successfully');

export default app;
