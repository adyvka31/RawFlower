interface FirebaseUserRecord {
  uid: string;
  email?: string;
  emailVerified?: boolean;
  disabled?: boolean;
}

interface AccountsLookupResponse {
  users?: Array<{
    localId: string;
    email?: string;
    emailVerified?: boolean;
    disabled?: boolean;
  }>;
  error?: {
    message?: string;
  };
}

interface FirestoreUserDoc {
  fields?: {
    role?: {
      stringValue?: string;
    };
  };
}

function extractBearerToken(request: Request): string | null {
  const header = request.headers.get('authorization') ?? '';
  if (!header.toLowerCase().startsWith('bearer ')) {
    return null;
  }
  const token = header.slice(7).trim();
  return token.length > 20 ? token : null;
}

/**
 * Verifies a Firebase Auth ID Token on the server using Identity Toolkit's
 * `accounts:lookup` endpoint (fails closed if credentials or token are invalid).
 */
export async function verifyFirebaseIdToken(
  request: Request
): Promise<FirebaseUserRecord | null> {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }

  const idToken = extractBearerToken(request);
  if (!idToken) {
    return null;
  }

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
        cache: 'no-store',
      }
    );
    if (!res.ok) {
      return null;
    }

    const payload = (await res.json()) as AccountsLookupResponse;
    const account = payload.users?.[0];
    if (!account || !account.localId || account.disabled) {
      return null;
    }

    return {
      uid: account.localId,
      email: account.email,
      emailVerified: account.emailVerified,
      disabled: account.disabled,
    };
  } catch {
    return null;
  }
}

/**
 * Checks whether the authenticated Firebase user has `role === 'admin'` in
 * Firestore using their own ID token (no service account secret required).
 */
export async function verifyFirebaseAdminUser(
  request: Request
): Promise<FirebaseUserRecord | null> {
  const user = await verifyFirebaseIdToken(request);
  if (!user) return null;

  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  const idToken = extractBearerToken(request);
  if (!projectId || !idToken) {
    return null;
  }

  try {
    const res = await fetch(
      `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/users/${encodeURIComponent(user.uid)}`,
      {
        headers: { Authorization: `Bearer ${idToken}` },
        cache: 'no-store',
      }
    );
    if (!res.ok) {
      return null;
    }

    const doc = (await res.json()) as FirestoreUserDoc;
    return doc.fields?.role?.stringValue === 'admin' ? user : null;
  } catch {
    return null;
  }
}
