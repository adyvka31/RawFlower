import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAnalytics, isSupported, type Analytics } from 'firebase/analytics';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? '',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? '',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? '',
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID ?? '',
};

/**
 * True when required Firebase client credentials are present in environment variables.
 * Kept lazy so Next.js build succeeds before `.env.local` is populated.
 */
export const isFirebaseConfigured: boolean = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId
);

function assertFirebaseConfigured(): void {
  if (!isFirebaseConfigured) {
    throw new Error(
      'Firebase is not configured. Copy .env.example to .env.local and fill in NEXT_PUBLIC_FIREBASE_* values.'
    );
  }
}

function getFirebaseApp(): FirebaseApp {
  assertFirebaseConfigured();
  return getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
}

export function getFirebaseAuth(): Auth {
  return getAuth(getFirebaseApp());
}

export function getFirebaseDb(): Firestore {
  return getFirestore(getFirebaseApp());
}

/**
 * Returns the active Firebase Auth user's ID token when signed in on the client.
 */
export async function getCurrentUserIdToken(): Promise<string | null> {
  if (typeof window === 'undefined' || !isFirebaseConfigured) {
    return null;
  }
  const auth = getFirebaseAuth();
  if (!auth.currentUser) {
    return null;
  }
  try {
    return await auth.currentUser.getIdToken();
  } catch {
    return null;
  }
}

/**
 * Initializes Firebase Analytics safely only in browser environments where supported.
 */
export async function getFirebaseAnalytics(): Promise<Analytics | null> {
  if (
    typeof window === 'undefined' ||
    !isFirebaseConfigured ||
    !firebaseConfig.measurementId
  ) {
    return null;
  }

  const supported = await isSupported();
  if (!supported) return null;
  return getAnalytics(getFirebaseApp());
}
