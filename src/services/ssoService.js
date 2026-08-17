import { db, gameZoneDb, interviewDb } from '../config/firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  deleteDoc, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  orderBy,
  limit
} from 'firebase/firestore';

/**
 * Returns the corresponding Firestore database instance based on target app.
 */
const getDbInstance = (targetAppId) => {
  if (targetAppId === 'playground') return gameZoneDb;
  if (targetAppId === 'exam') return interviewDb;
  return db;
};

/**
 * Generates a short-lived SSO token (expires in 5 minutes)
 * and stores it directly in the TARGET application's Firestore database.
 */
export const generateSSOToken = async (userId, userFullName, userEmail, targetAppId, studentDetails = {}) => {
  try {
    const targetDb = getDbInstance(targetAppId);
    
    // Create a new document reference with an auto-generated ID
    const ssoRef = doc(collection(targetDb, "sso_tokens"));
    const tokenId = ssoRef.id;
    
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 5 * 60 * 1000); // 5 minutes expiration
    
    await setDoc(ssoRef, {
      tokenId,
      uid: userId,
      fullName: userFullName || 'Learner',
      email: userEmail || '',
      phone: studentDetails.phone || '',
      rollNo: studentDetails.rollNo || '',
      collegeName: studentDetails.collegeName || '',
      btechYear: studentDetails.btechYear || '',
      resumeUrl: studentDetails.resumeUrl || '',
      resumeScore: studentDetails.resumeScore || null,
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString()
    });
    
    return tokenId;
  } catch (error) {
    console.error(`Error generating SSO token for ${targetAppId}:`, error);
    throw error;
  }
};

/**
 * Validates a given SSO token from the TARGET application's Firestore.
 * If valid, returns the user data and deletes the token to ensure one-time use.
 */
export const validateSSOToken = async (tokenId, targetAppId) => {
  if (!tokenId) return null;
  try {
    const targetDb = getDbInstance(targetAppId);
    const docRef = doc(targetDb, "sso_tokens", tokenId);
    const snap = await getDoc(docRef);
    
    if (!snap.exists()) {
      console.warn(`SSO Token does not exist in ${targetAppId} DB:`, tokenId);
      return null;
    }
    
    const data = snap.data();
    const now = new Date();
    const expiresAt = new Date(data.expiresAt);
    
    if (now > expiresAt) {
      console.warn(`SSO Token expired in ${targetAppId} DB:`, tokenId);
      await deleteDoc(docRef); // Clean up expired token
      return null;
    }
    
    // One-time use: delete after successful retrieval
    await deleteDoc(docRef);
    
    return {
      uid: data.uid,
      fullName: data.fullName,
      email: data.email,
      phone: data.phone || '',
      rollNo: data.rollNo || '',
      collegeName: data.collegeName || '',
      btechYear: data.btechYear || '',
      resumeUrl: data.resumeUrl || '',
      resumeScore: data.resumeScore || null
    };
  } catch (error) {
    console.error(`Error validating SSO token in ${targetAppId} DB:`, error);
    return null;
  }
};

/**
 * Logs an activity performed in a partner application.
 * Writes directly to that partner app's database.
 */
export const logPartnerActivity = async (userId, userFullName, userEmail, appName, action, details = "", targetAppId) => {
  if (!userId) return;
  try {
    const targetDb = getDbInstance(targetAppId);
    await addDoc(collection(targetDb, "partner_activities"), {
      uid: userId,
      userFullName: userFullName || 'Learner',
      userEmail: userEmail || '',
      app: appName,
      action: action,
      details: details,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error(`Error logging activity in ${targetAppId} DB:`, error);
  }
};

/**
 * Fetches activity logs for a specific user from BOTH partner databases,
 * merges them, and sorts them chronologically.
 */
export const getPartnerActivities = async (userId) => {
  if (!userId) return [];
  const activities = [];
  
  // 1. Fetch from Game Zone Database
  try {
    const q1 = query(
      collection(gameZoneDb, "partner_activities"),
      where("uid", "==", userId),
      orderBy("timestamp", "desc"),
      limit(10)
    );
    const snap1 = await getDocs(q1);
    snap1.docs.forEach(doc => {
      activities.push({ id: doc.id, ...doc.data() });
    });
  } catch (e) {
    console.error("Error fetching activities from Game Zone DB:", e);
    // Ignore error if collection/index doesn't exist yet
  }
  
  // 2. Fetch from Interview Database
  try {
    const q2 = query(
      collection(interviewDb, "partner_activities"),
      where("uid", "==", userId),
      orderBy("timestamp", "desc"),
      limit(10)
    );
    const snap2 = await getDocs(q2);
    snap2.docs.forEach(doc => {
      activities.push({ id: doc.id, ...doc.data() });
    });
  } catch (e) {
    console.error("Error fetching activities from Interview DB:", e);
    // Ignore error if collection/index doesn't exist yet
  }
  
  // 3. Sort combined activities by timestamp descending
  activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  
  // 4. Return top 20
  return activities.slice(0, 20);
};
