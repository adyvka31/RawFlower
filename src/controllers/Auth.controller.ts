import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  type Unsubscribe,
  type User as FirebaseUser,
} from 'firebase/auth';
import { getFirebaseAuth, isFirebaseConfigured } from '@/config/firebase';
import { isNonEmpty, isValidEmail } from '@/lib/validators';
import { UserModel, type ActionResult, type User } from '@/models';

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unexpected authentication error';
}

export const AuthController = {
  async signUp(
    name: string,
    email: string,
    password: string
  ): Promise<ActionResult<User>> {
    if (!isNonEmpty(name)) {
      return { success: false, error: 'Name is required.' };
    }
    if (!isValidEmail(email)) {
      return { success: false, error: 'Please enter a valid email address.' };
    }
    if (password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters.' };
    }

    try {
      const auth = getFirebaseAuth();
      const credential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      await updateProfile(credential.user, { displayName: name.trim() });

      const user = await UserModel.create(credential.user.uid, {
        name: name.trim(),
        email: email.trim(),
        role: 'customer',
      });

      return { success: true, data: user };
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  },

  async signIn(email: string, password: string): Promise<ActionResult<User | null>> {
    if (!isValidEmail(email)) {
      return { success: false, error: 'Please enter a valid email address.' };
    }
    if (!isNonEmpty(password)) {
      return { success: false, error: 'Password is required.' };
    }

    try {
      const auth = getFirebaseAuth();
      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      const profile = await UserModel.findById(credential.user.uid);
      return { success: true, data: profile };
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  },

  async signOut(): Promise<ActionResult> {
    try {
      const auth = getFirebaseAuth();
      await firebaseSignOut(auth);
      return { success: true };
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  },

  async getCurrentUserProfile(uid: string): Promise<ActionResult<User | null>> {
    try {
      const profile = await UserModel.findById(uid);
      return { success: true, data: profile };
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  },

  subscribeAuthState(
    callback: (firebaseUser: FirebaseUser | null) => void
  ): Unsubscribe {
    if (!isFirebaseConfigured) {
      callback(null);
      return () => {};
    }
    const auth = getFirebaseAuth();
    return onAuthStateChanged(auth, callback);
  },
};
