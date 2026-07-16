import { createContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { onAuthStateChanged, type User as FirebaseUser, type AuthProvider } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../lib/firebase';
import {
  loginWithEmail,
  registerWithEmail,
  loginWithGoogle,
  loginWithGitHub,
  linkProvider,
  unlinkProvider,
  logout as firebaseLogout,
} from '../lib/auth';
import type { User } from '../types';
import Loading from '../components/ui/Loading';

interface AuthContextValue {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  userRole: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginWithGithub: () => Promise<void>;
  logout: () => Promise<void>;
  linkProvider: (provider: AuthProvider) => Promise<void>;
  unlinkProvider: (providerId: string) => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

async function fetchUserDoc(uid: string): Promise<User | null> {
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      return { ...userDoc.data(), id: userDoc.id } as unknown as User;
    }
  } catch {
    // 忽略读取错误
  }
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);

      if (fbUser) {
        const userData = await fetchUserDoc(fbUser.uid);

        // 如果 Firestore 文档缺少 providers 字段，从 Firebase Auth 推断
        if (userData && (!userData.providers || userData.providers.length === 0)) {
          const authProviders = fbUser.providerData.map(p => p.providerId);
          userData.providers = authProviders;
        }

        setUser(userData);
        setUserRole(userData?.role || null);
      } else {
        setUser(null);
        setUserRole(null);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const refreshUser = useCallback(async (uid: string) => {
    const userData = await fetchUserDoc(uid);
    setUser(userData);
    setUserRole(userData?.role || null);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const credential = await loginWithEmail(email, password);
    await refreshUser(credential.user.uid);
  }, [refreshUser]);

  const register = useCallback(async (email: string, password: string, displayName: string) => {
    const credential = await registerWithEmail(email, password, displayName);
    await refreshUser(credential.user.uid);
  }, [refreshUser]);

  const googleLogin = useCallback(async () => {
    const credential = await loginWithGoogle();
    await refreshUser(credential.user.uid);
  }, [refreshUser]);

  const githubLogin = useCallback(async () => {
    const credential = await loginWithGitHub();
    await refreshUser(credential.user.uid);
  }, [refreshUser]);

  const linkWithProvider = useCallback(async (provider: AuthProvider) => {
    await linkProvider(provider);
    // 刷新以获取更新后的 providers 数组
    if (auth.currentUser) {
      await refreshUser(auth.currentUser.uid);
    }
  }, [refreshUser]);

  const unlinkWithProvider = useCallback(async (providerId: string) => {
    await unlinkProvider(providerId);
    if (auth.currentUser) {
      await refreshUser(auth.currentUser.uid);
    }
  }, [refreshUser]);

  const logout = useCallback(async () => {
    await firebaseLogout();
    setUser(null);
    setUserRole(null);
  }, []);

  if (loading && isFirebaseConfigured()) {
    return <Loading text="初始化中..." fullPage />;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        userRole,
        loading,
        isAuthenticated: !!firebaseUser && !!user,
        login,
        register,
        loginWithGoogle: googleLogin,
        loginWithGithub: githubLogin,
        logout,
        linkProvider: linkWithProvider,
        unlinkProvider: unlinkWithProvider,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
