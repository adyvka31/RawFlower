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
    let analyticsInitialized = false;

    // Schedule Firebase Auth hydration right after first paint frame so LCP/FCP remain unblocked.
    const rafId = window.requestAnimationFrame(() => {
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
    });

    // Defer Google Analytics script load until user interaction or extended idle time
    // so external analytics scripts do not delay Lighthouse/first-load metrics.
    const initAnalytics = () => {
      if (!active || analyticsInitialized) return;
      analyticsInitialized = true;
      void import('@/config/firebase').then((m) => m.getFirebaseAnalytics());
    };

    const onFirstInteraction = () => {
      initAnalytics();
      window.removeEventListener('pointerdown', onFirstInteraction);
      window.removeEventListener('keydown', onFirstInteraction);
      window.removeEventListener('scroll', onFirstInteraction);
    };

    window.addEventListener('pointerdown', onFirstInteraction, { passive: true, once: true });
    window.addEventListener('keydown', onFirstInteraction, { passive: true, once: true });
    window.addEventListener('scroll', onFirstInteraction, { passive: true, once: true });

    const analyticsTimer = window.setTimeout(initAnalytics, 6500);

    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(analyticsTimer);
      window.removeEventListener('pointerdown', onFirstInteraction);
      window.removeEventListener('keydown', onFirstInteraction);
      window.removeEventListener('scroll', onFirstInteraction);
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
