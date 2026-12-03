'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import type { ActionResult, User } from '@/models';

interface AuthContextValue {
  user: FirebaseUser | null;
  profile: User | null;
  loading: boolean;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<ActionResult<User | null>>;
  signUp: (
    name: string,
    email: string,
    password: string
  ) => Promise<ActionResult<User>>;
  signOut: () => Promise<ActionResult>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const loadAuthController = () =>
  import('@/controllers/Auth.controller').then((m) => m.AuthController);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    void loadAuthController().then((AuthController) => {
      if (!active) return;
      unsubscribe = AuthController.subscribeAuthState(async (firebaseUser) => {
        if (!active) return;
        setUser(firebaseUser);
        if (firebaseUser) {
          const res = await AuthController.getCurrentUserProfile(firebaseUser.uid);
          if (active) {
            setProfile(res.success ? (res.data ?? null) : null);
          }
        } else {
          setProfile(null);
        }
        if (active) setLoading(false);
      });
    });

    const analyticsTimer = window.setTimeout(() => {
      void import('@/config/firebase').then((m) => m.getFirebaseAnalytics());
    }, 1500);

    return () => {
      active = false;
      window.clearTimeout(analyticsTimer);
      unsubscribe?.();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const AuthController = await loadAuthController();
    const res = await AuthController.signIn(email, password);
    if (res.success && res.data) {
      setProfile(res.data);
    }
    return res;
  }, []);

  const signUp = useCallback(
    async (name: string, email: string, password: string) => {
      const AuthController = await loadAuthController();
      const res = await AuthController.signUp(name, email, password);
      if (res.success && res.data) {
        setProfile(res.data);
      }
      return res;
    },
    []
  );

  const signOut = useCallback(async () => {
    const AuthController = await loadAuthController();
    const res = await AuthController.signOut();
    if (res.success) {
      setUser(null);
      setProfile(null);
    }
    return res;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      isAdmin: profile?.role === 'admin',
      signIn,
      signUp,
      signOut,
    }),
    [user, profile, loading, signIn, signUp, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
