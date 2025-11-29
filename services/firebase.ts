
import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithEmailAndPassword as firebaseSignIn, 
  createUserWithEmailAndPassword as firebaseSignUp,
  onAuthStateChanged as firebaseOnAuthStateChanged,
  signOut as firebaseSignOut,
  User
} from "firebase/auth";
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  addDoc, 
  updateDoc,
  query,
  where,
  getDocs,
  orderBy
} from "firebase/firestore";

import { UserProfile, OnboardingData, SentimentData, DailyCheckIn, JournalEntry } from "../types";

// ------------------------------------------------------------------
// CONFIGURATION
// ------------------------------------------------------------------
const firebaseConfig = {
  apiKey: "AIzaSyDFq9OFDoSRWSWwE2ITJ6iiNW48EnPqRNo".trim(),
  authDomain: "feelsu-c5596.firebaseapp.com".trim(),
  projectId: "feelsu-c5596".trim(),
  storageBucket: "feelsu-c5596.firebasestorage.app".trim(),
  messagingSenderId: "462108009192".trim(),
  appId: "1:462108009192:web:973090769273842af1df5d".trim(),
  measurementId: "G-NPJC5W6QX6".trim()
};

// ------------------------------------------------------------------
// MODE SELECTION
// ------------------------------------------------------------------

// ⚠️ IMPORTANT: Set this to FALSE once you have created the Firestore Database in the Firebase Console.
// Currently set to FALSE to use Production DB.
const FORCE_MOCK = false; 

// Detect if we are in Mock Mode (Placeholder keys still present OR Force Mock enabled)
const isMock = FORCE_MOCK || firebaseConfig.apiKey === "PASTE_YOUR_API_KEY_HERE" || firebaseConfig.apiKey.includes("PASTE_");

if (isMock) {
  console.log("⚠️ RUNNING IN DEMO/MOCK MODE: Using localStorage for persistence.");
}

// ------------------------------------------------------------------
// INITIALIZATION
// ------------------------------------------------------------------
let app: any;
let realAuth: any;
let realDb: any;

if (!isMock) {
  try {
    app = initializeApp(firebaseConfig);
    realAuth = getAuth(app);
    realDb = getFirestore(app);
  } catch (e) {
    console.error("Firebase Initialization Failed:", e);
    // Fallback if init fails
    console.warn("Falling back to mock mode due to initialization error.");
  }
}

// Export auth instance (Real or Mock Object)
export const auth = isMock 
  ? { 
      currentUser: JSON.parse(localStorage.getItem('mindmate_mock_user') || 'null') 
    } 
  : realAuth;

// ------------------------------------------------------------------
// AUTH WRAPPERS
// ------------------------------------------------------------------

export const signIn = async (email: string, pass: string) => {
  if (isMock) {
    // Simulate network delay
    await new Promise(r => setTimeout(r, 800));
    if (email && pass) {
      const mockUser = { uid: "mock-user-123", email: email };
      localStorage.setItem('mindmate_mock_user', JSON.stringify(mockUser));
      // Notify listener manually
      window.dispatchEvent(new CustomEvent('mock-auth-change', { detail: mockUser }));
      return { user: mockUser };
    }
    throw new Error("Invalid credentials (mock)");
  }
  if (!realAuth) throw new Error("Firebase Auth not initialized");
  return firebaseSignIn(realAuth, email, pass);
};

export const signUp = async (email: string, pass: string) => {
  if (isMock) {
    await new Promise(r => setTimeout(r, 800));
    const mockUser = { uid: "mock-user-123", email: email };
    localStorage.setItem('mindmate_mock_user', JSON.stringify(mockUser));
    window.dispatchEvent(new CustomEvent('mock-auth-change', { detail: mockUser }));
    return { user: mockUser };
  }
  if (!realAuth) throw new Error("Firebase Auth not initialized");
  return firebaseSignUp(realAuth, email, pass);
};

export const logoutUser = async () => {
  if (isMock) {
    localStorage.removeItem('mindmate_mock_user');
    window.dispatchEvent(new CustomEvent('mock-auth-change', { detail: null }));
    return;
  }
  if (!realAuth) return;
  return firebaseSignOut(realAuth);
};

export const subscribeToAuthChanges = (callback: (user: User | null) => void) => {
  if (isMock) {
    // Initial check
    const stored = localStorage.getItem('mindmate_mock_user');
    if (stored) callback(JSON.parse(stored));
    else callback(null);

    // Listen for mock updates
    const handler = (e: any) => callback(e.detail);
    window.addEventListener('mock-auth-change', handler);
    return () => window.removeEventListener('mock-auth-change', handler);
  }
  
  if (!realAuth) {
    console.warn("Auth not initialized, returning null user");
    callback(null);
    return () => {};
  }
  
  return firebaseOnAuthStateChanged(realAuth, callback);
};

// ------------------------------------------------------------------
// DATA WRAPPERS
// ------------------------------------------------------------------

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  if (isMock) {
    const stored = localStorage.getItem(`user_profile_${uid}`);
    return stored ? JSON.parse(stored) : null;
  }
  
  try {
    if (!realDb) throw new Error("Firestore not initialized");
    const docRef = doc(realDb, "users", uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as UserProfile;
    }
  } catch (error: any) {
    console.error("Error fetching user profile:", error);
    // Propagate permission denied errors so the UI can prompt the user to fix rules
    if (error.code === 'permission-denied') {
      throw error;
    }
  }
  return null;
};

export const createUserProfile = async (uid: string, email: string | null, displayName?: string) => {
  const userProfile: UserProfile = {
    uid,
    email,
    displayName: displayName || "Vibe Explorer",
    onboardingComplete: false,
    initialScanComplete: false,
    createdAt: Date.now()
  };

  if (isMock) {
    localStorage.setItem(`user_profile_${uid}`, JSON.stringify(userProfile));
    return userProfile;
  }

  if (!realDb) return;
  
  try {
    await setDoc(doc(realDb, "users", uid), userProfile);
    return userProfile;
  } catch (error: any) {
    if (error.code === 'permission-denied') {
      throw error;
    }
    console.error("Error creating profile:", error);
    throw error;
  }
};

export const updateOnboardingStatus = async (uid: string, data: DailyCheckIn) => {
  // Sanitize data to remove undefined values which Firestore rejects
  // This is crucial for optional fields like 'doomScrollEffect'
  const safeData = JSON.parse(JSON.stringify(data));

  if (isMock) {
    const profile = await getUserProfile(uid);
    if (profile) {
      profile.onboardingComplete = true;
      profile.dailyCheckIn = safeData;
      localStorage.setItem(`user_profile_${uid}`, JSON.stringify(profile));
    }
    return;
  }

  if (!realDb) return;
  const userRef = doc(realDb, "users", uid);
  await updateDoc(userRef, {
    onboardingComplete: true,
    dailyCheckIn: safeData
  });
};

export const updateInitialScanStatus = async (uid: string) => {
  if (isMock) {
    const profile = await getUserProfile(uid);
    if (profile) {
      profile.initialScanComplete = true;
      localStorage.setItem(`user_profile_${uid}`, JSON.stringify(profile));
    }
    return;
  }

  if (!realDb) return;
  const userRef = doc(realDb, "users", uid);
  await updateDoc(userRef, {
    initialScanComplete: true
  });
};

export const saveMoodEntry = async (uid: string, data: SentimentData) => {
  if (isMock) {
    const key = `moods_${uid}`;
    const existing = JSON.parse(localStorage.getItem(key) || '[]');
    localStorage.setItem(key, JSON.stringify([...existing, data]));
    return;
  }

  if (!realDb) return;
  const moodsRef = collection(realDb, "users", uid, "moods");
  await addDoc(moodsRef, data);
};

export const saveJournalEntry = async (uid: string, entry: JournalEntry) => {
  // Sanitize to remove undefined
  const safeEntry = JSON.parse(JSON.stringify(entry));

  if (isMock) {
    const key = `journal_${uid}`;
    const existing = JSON.parse(localStorage.getItem(key) || '[]');
    localStorage.setItem(key, JSON.stringify([safeEntry, ...existing]));
    return;
  }

  if (!realDb) return;
  const journalRef = collection(realDb, "users", uid, "journal");
  // We use the ID as the document ID for easier updates later if needed, or let firestore gen it
  await addDoc(journalRef, safeEntry);
};

export const getJournalEntries = async (uid: string): Promise<JournalEntry[]> => {
  if (isMock) {
    const key = `journal_${uid}`;
    return JSON.parse(localStorage.getItem(key) || '[]');
  }

  if (!realDb) return [];

  try {
    const journalRef = collection(realDb, "users", uid, "journal");
    const q = query(journalRef, orderBy("timestamp", "desc"));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as JournalEntry));
  } catch (error) {
    console.error("Error fetching journal:", error);
    return [];
  }
};
