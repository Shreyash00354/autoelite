// ============================================================
//  FIREBASE CONFIGURATION
//  Replace the values below with your actual Firebase project config:
//  Firebase Console → Project Settings → Your Apps → Web App
// ============================================================

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyC6zAD3bN_JLRbi1GsFQrm76roiI9f4m8M",
    authDomain: "autoelite-783e3.firebaseapp.com",
    projectId: "autoelite-783e3",
    storageBucket: "autoelite-783e3.firebasestorage.app",
    messagingSenderId: "837653013079",
    appId: "1:837653013079:web:604423cd3c382ccf153912",
    measurementId: "G-VFMTJK2T3K"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Services
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

export default app;
