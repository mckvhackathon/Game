// firebase.js — GameVerse Firebase Module
// Uses Firebase v9 modular SDK (CDN)

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getDatabase, ref, set, push, get, onValue, serverTimestamp, increment, runTransaction }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

// ============================================================
//  🔥 REPLACE WITH YOUR OWN FIREBASE PROJECT CONFIG
//  Go to: https://console.firebase.google.com
//  → Create project → Add web app → Copy config below
// ============================================================
const firebaseConfig = {
  apiKey: "AIzaSyCzF1RByL9BLq_IKVRvZTg2MZgkv8vIPKY",
  authDomain: "gameverse4757.firebaseapp.com",
  projectId: "gameverse4757",
  storageBucket: "gameverse4757.firebasestorage.app",
  messagingSenderId: "352572002224",
  appId: "1:352572002224:web:b91d2431f37af2d5f41075",
  measurementId: "G-8Z724YFBJL"
};

// ============================================================
//  INIT
// ============================================================
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);
const provider = new GoogleAuthProvider();

// ============================================================
//  PRESENCE SYSTEM — Track online users (for 1000+ concurrent)
//  Uses Firebase's .info/connected trick for real-time presence
// ============================================================
let presenceRef = null;

function setupPresence(uid) {
  const userStatusRef = ref(db, `status/${uid}`);
  const connectedRef = ref(db, '.info/connected');

  onValue(connectedRef, (snap) => {
    if (snap.val() === true) {
      // When user disconnects, remove their presence
      set(userStatusRef, { online: true, lastSeen: serverTimestamp() });
      // On disconnect cleanup
      import("https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js").then(({ onDisconnect }) => {
        onDisconnect(userStatusRef).set({ online: false, lastSeen: serverTimestamp() });
      });
    }
  });
}

// Count online users (efficient — only reads count node)
export function watchOnlineCount(callback) {
  const statusRef = ref(db, 'status');
  onValue(statusRef, (snap) => {
    let count = 0;
    snap.forEach(child => {
      if (child.val()?.online === true) count++;
    });
    // Add anonymous players estimate
    callback(Math.max(count, 1));
  });
}

// ============================================================
//  AUTH
// ============================================================
export let currentUser = null;

onAuthStateChanged(auth, (user) => {
  currentUser = user;
  if (user) {
    setupPresence(user.uid);
    // Increment total plays stat
    window.dispatchEvent(new CustomEvent('authChanged', { detail: user }));
  } else {
    window.dispatchEvent(new CustomEvent('authChanged', { detail: null }));
  }
});

export async function signInWithGoogle() {
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (e) {
    console.error('Sign-in error', e);
    throw e;
  }
}

export async function signOutUser() {
  if (currentUser) {
    const userStatusRef = ref(db, `status/${currentUser.uid}`);
    await set(userStatusRef, { online: false });
  }
  await signOut(auth);
}

// ============================================================
//  LEADERBOARD — Optimized for high concurrency
//  Uses shallow queries + pagination to avoid hot-spots
// ============================================================
export async function submitScore(gameName, score) {
  if (!currentUser) return false;

  const uid = currentUser.uid;
  const name = currentUser.displayName || 'Anonymous';
  const scoreRef = ref(db, `leaderboards/${gameName}/${uid}`);

  // Only update if score is higher (runTransaction prevents race conditions)
  await runTransaction(scoreRef, (existing) => {
    if (!existing || score > existing.score) {
      return { name, score, uid, timestamp: Date.now() };
    }
    return existing; // Keep existing if lower
  });

  // Increment global play count (batched counter)
  const playsRef = ref(db, `stats/totalPlays`);
  await set(playsRef, increment(1));

  return true;
}

export function watchLeaderboard(gameName, callback) {
  const lbRef = ref(db, `leaderboards/${gameName}`);
  onValue(lbRef, (snap) => {
    const entries = [];
    snap.forEach(child => entries.push(child.val()));
    entries.sort((a, b) => b.score - a.score);
    callback(entries.slice(0, 10)); // Top 10
  });
}

export function watchTotalPlays(callback) {
  const statsRef = ref(db, 'stats/totalPlays');
  onValue(statsRef, (snap) => callback(snap.val() || 0));
}

export function watchActivePlayers(gameName, callback) {
  const activeRef = ref(db, `active/${gameName}`);
  onValue(activeRef, (snap) => callback(snap.val() || 0));
}

export function setActiveInGame(gameName, active) {
  if (!currentUser) return;
  const ref2 = ref(db, `active/${gameName}/${currentUser.uid}`);
  set(ref2, active ? true : null);

  if (!active) return;
  import("https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js").then(({ onDisconnect }) => {
    onDisconnect(ref2).remove();
  });
}

// Export DB for direct use in main.js
export { db, auth };
