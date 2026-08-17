import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration (Core LearnLoop)
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Game Zone Firebase Config
const gameZoneConfig = {
    apiKey: import.meta.env.VITE_GAMEZONE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_GAMEZONE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_GAMEZONE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_GAMEZONE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_GAMEZONE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_GAMEZONE_FIREBASE_APP_ID
};

// Interview Area Firebase Config
const interviewConfig = {
    apiKey: import.meta.env.VITE_INTERVIEW_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_INTERVIEW_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_INTERVIEW_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_INTERVIEW_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_INTERVIEW_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_INTERVIEW_FIREBASE_APP_ID
};

// Initialize Firebase Default (LearnLoop Core)
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Initialize Firebase Game Zone (App 2) with named registration
let gameZoneDbInstance;
if (import.meta.env.VITE_GAMEZONE_FIREBASE_API_KEY) {
    try {
        const gameZoneApp = initializeApp(gameZoneConfig, "game-zone");
        gameZoneDbInstance = getFirestore(gameZoneApp);
    } catch (e) {
        console.error("Error initializing Game Zone Firebase App:", e);
        gameZoneDbInstance = db;
    }
} else {
    gameZoneDbInstance = db;
}
export const gameZoneDb = gameZoneDbInstance;

// Initialize Firebase Interview Area (App 3) with named registration
let interviewDbInstance;
if (import.meta.env.VITE_INTERVIEW_FIREBASE_API_KEY) {
    try {
        const interviewApp = initializeApp(interviewConfig, "interview");
        interviewDbInstance = getFirestore(interviewApp);
    } catch (e) {
        console.error("Error initializing Interview Firebase App:", e);
        interviewDbInstance = db;
    }
} else {
    interviewDbInstance = db;
}
export const interviewDb = interviewDbInstance;
