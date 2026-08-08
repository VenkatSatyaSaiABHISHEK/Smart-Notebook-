import { initializeApp } from "firebase/app";
import { getFirestore, doc, updateDoc, getDoc, collection, getDocs, deleteDoc } from "firebase/firestore";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Manually parse .env
const envPath = path.resolve(__dirname, '../.env');
const envContent = fs.readFileSync(envPath, 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    let value = match[2] ? match[2].trim() : '';
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    env[match[1]] = value;
  }
});

const firebaseConfig = {
    apiKey: env.VITE_FIREBASE_API_KEY,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const targetUser = "GSn3h0eTI.AValRrcPFhTnIJ7VY03";

async function clearLimits() {
  try {
    // 1. Reset user token usage
    const userRef = doc(db, "users", targetUser);
    await updateDoc(userRef, {
      tokensUsed: 0
    });
    console.log(`SUCCESS: Reset tokensUsed to 0 for user ${targetUser}`);
    
    // 2. Find and clean any notebook entries with the "Daily Groq limit" message
    console.log("Searching for notebook days with limit messages...");
    
    // Since we don't know which day it is, we can scan days 1 to 30
    for (let day = 1; day <= 30; day++) {
      const entriesRef = collection(db, `users/${targetUser}/notebook_days/${day}/entries`);
      const snapshot = await getDocs(entriesRef);
      
      for (const entryDoc of snapshot.docs) {
        const data = entryDoc.data();
        let needsUpdate = false;
        const updateObj = {};
        
        if (data.aiResult && data.aiResult.includes("Daily Groq limit completed")) {
          updateObj.aiResult = "";
          needsUpdate = true;
        }
        if (data.aiExample && data.aiExample.includes("Daily Groq limit completed")) {
          updateObj.aiExample = "";
          needsUpdate = true;
        }
        if (data.content && data.content.includes("Daily Groq limit completed")) {
          updateObj.content = "No content due to limit error.";
          needsUpdate = true;
        }
        
        if (needsUpdate) {
          console.log(`Found limit message in Day ${day}, Entry ${entryDoc.id}. Cleaning...`);
          await updateDoc(doc(db, `users/${targetUser}/notebook_days/${day}/entries`, entryDoc.id), updateObj);
          console.log(`SUCCESS: Cleaned entry ${entryDoc.id}`);
        }
      }
    }
    
    console.log("All cleaning operations finished.");
  } catch (err) {
    console.error("FAILED to run clear limits:", err.message);
  }
}

clearLimits();
