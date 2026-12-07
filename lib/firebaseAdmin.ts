import * as admin from 'firebase-admin';

// Re-export FieldValue for convenience
export const FieldValue = admin.firestore.FieldValue;

/**
 * Initializes and returns the Firebase Admin App instance.
 * Gracefully returns null during build time or when environment variables are missing.
 */
export function getFirebaseAdminApp(): admin.app.App | null {
  if (admin.apps.length > 0) {
    return admin.apps[0]!;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  let privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (!projectId || !clientEmail || !privateKey) {
    // Missing credentials - don't throw during build or static evaluation
    return null;
  }

  try {
    // Unescape newlines if needed and remove surrounding quotes
    privateKey = privateKey.replace(/\\n/g, '\n');
    if (privateKey.startsWith('"') && privateKey.endsWith('"')) {
      privateKey = privateKey.slice(1, -1);
    }

    return admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey,
      }),
      databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
    });
  } catch (error) {
    console.error('Firebase admin initialization error:', error);
    return null;
  }
}

/**
 * Helper to ensure Firebase Admin is initialized before accessing services at runtime.
 */
function requireAdminApp(): admin.app.App {
  const app = getFirebaseAdminApp();
  if (!app) {
    throw new Error(
      'Firebase Admin SDK could not be initialized. Please verify that FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY environment variables are configured in your deployment settings.'
    );
  }
  return app;
}

export function getAdminDb(): admin.firestore.Firestore {
  return admin.firestore(requireAdminApp());
}

export function getAdminAuth(): admin.auth.Auth {
  return admin.auth(requireAdminApp());
}

// Proxies allow existing code `adminDb.collection(...)` and `adminAuth.updateUser(...)`
// to work seamlessly while delaying initialization until actual runtime method/property access.
export const adminDb = new Proxy({} as admin.firestore.Firestore, {
  get(_target, prop) {
    const db = getAdminDb();
    const value = (db as any)[prop];
    return typeof value === 'function' ? value.bind(db) : value;
  },
});

export const adminAuth = new Proxy({} as admin.auth.Auth, {
  get(_target, prop) {
    const auth = getAdminAuth();
    const value = (auth as any)[prop];
    return typeof value === 'function' ? value.bind(auth) : value;
  },
});

export { admin };

