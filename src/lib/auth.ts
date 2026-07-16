import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  linkWithPopup,
  unlink,
  fetchSignInMethodsForEmail,
  type UserCredential,
  type AuthProvider,
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, arrayUnion, arrayRemove, Timestamp } from 'firebase/firestore';
import { auth, db, googleProvider, githubProvider } from './firebase';
import type { User, UserRole } from '../types';

// ========== 提供者 ID 常量 ==========
export const PROVIDER_IDS = {
  PASSWORD: 'password',
  GOOGLE: 'google.com',
  GITHUB: 'github.com',
} as const;

// ========== 邮箱 + 密码登录 ==========

export async function loginWithEmail(email: string, password: string): Promise<UserCredential> {
  return signInWithEmailAndPassword(auth, email, password);
}

// ========== 邮箱 + 密码注册 ==========

export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<UserCredential> {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName });
  await createUserDocument(credential.user.uid, {
    email,
    displayName,
    photoURL: null,
    role: 'reader' as UserRole,
    bio: '',
    providers: [PROVIDER_IDS.PASSWORD],
  });
  return credential;
}

// ========== Google OAuth 登录 ==========

export async function loginWithGoogle(): Promise<UserCredential> {
  const credential = await signInWithPopup(auth, googleProvider);
  // 如果用户文档不存在则创建，否则追加 provider
  await syncUserDocument(credential, PROVIDER_IDS.GOOGLE);
  return credential;
}

// ========== GitHub OAuth 登录 ==========

export async function loginWithGitHub(): Promise<UserCredential> {
  const credential = await signInWithPopup(auth, githubProvider);
  // 如果用户文档不存在则创建，否则追加 provider
  await syncUserDocument(credential, PROVIDER_IDS.GITHUB);
  return credential;
}

// ========== 登出 ==========

export async function logout(): Promise<void> {
  return signOut(auth);
}

// ========== 密码重置 ==========

export async function resetPassword(email: string): Promise<void> {
  return sendPasswordResetEmail(auth, email);
}

// ========== 账户链接 ==========

/**
 * 为当前登录用户链接一个新的身份提供者
 * 例如：邮箱注册用户绑定 Google 或 GitHub
 */
export async function linkProvider(provider: AuthProvider): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('no-current-user');
  }

  await linkWithPopup(currentUser, provider);

  // 获取 provider ID 并更新 Firestore
  const providerId = getProviderIdFromAuthProvider(provider);
  const userRef = doc(db, 'users', currentUser.uid);
  await updateDoc(userRef, {
    providers: arrayUnion(providerId),
    updatedAt: Timestamp.now(),
  });
}

/**
 * 为当前登录用户解绑一个身份提供者
 * 至少保留一种登录方式
 */
export async function unlinkProvider(providerId: string): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('no-current-user');
  }

  // 检查是否仅剩最后一个提供者
  const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
  if (userDoc.exists()) {
    const userData = userDoc.data();
    const currentProviders: string[] = userData.providers || [];
    if (currentProviders.length <= 1) {
      throw new Error('last-provider');
    }
  }

  // 解绑（Firebase Auth 端）
  await unlink(currentUser, providerId);

  // 更新 Firestore
  const userRef = doc(db, 'users', currentUser.uid);
  await updateDoc(userRef, {
    providers: arrayRemove(providerId),
    updatedAt: Timestamp.now(),
  });
}

// ========== 检查邮箱的登录方式 ==========

/**
 * 查询某个邮箱已绑定的登录方式
 * 用于处理登录冲突
 */
export async function getSignInMethods(email: string): Promise<string[]> {
  return fetchSignInMethodsForEmail(auth, email);
}

// ========== 更新用户资料 ==========

export async function updateUserProfile(
  uid: string,
  data: { displayName?: string; bio?: string; photoURL?: string | null }
): Promise<void> {
  const userRef = doc(db, 'users', uid);
  const currentUser = auth.currentUser;

  // 同步 Firebase Auth profile
  if (currentUser) {
    const authUpdates: { displayName?: string; photoURL?: string | null } = {};
    if (data.displayName) {
      authUpdates.displayName = data.displayName;
    }
    if (data.photoURL !== undefined) {
      // Firebase Auth 不接受 null，用 undefined 表示移除头像
      authUpdates.photoURL = data.photoURL ?? undefined;
    }
    if (Object.keys(authUpdates).length > 0) {
      await updateProfile(currentUser, authUpdates);
    }
  }

  await setDoc(userRef, { ...data, updatedAt: Timestamp.now() }, { merge: true });
}

// ========== 用户角色 ==========

export async function getUserRole(uid: string): Promise<UserRole | null> {
  const userDoc = await getDoc(doc(db, 'users', uid));
  if (!userDoc.exists()) return null;
  return (userDoc.data() as User).role;
}

export function canPublish(role: string | null): boolean {
  return role === 'author' || role === 'admin';
}

// ========== 内部函数 ==========

/**
 * 创建 Firestore 用户文档
 */
async function createUserDocument(
  uid: string,
  data: {
    email: string;
    displayName: string;
    photoURL: string | null;
    role: UserRole;
    bio: string;
    providers: string[];
  }
): Promise<void> {
  const userRef = doc(db, 'users', uid);
  await setDoc(userRef, {
    uid,
    ...data,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
}

/**
 * 同步 OAuth 登录后的用户文档
 * - 不存在则创建
 * - 已存在则追加 provider（防止重复）
 */
async function syncUserDocument(credential: UserCredential, providerId: string): Promise<void> {
  const userDoc = await getDoc(doc(db, 'users', credential.user.uid));

  if (!userDoc.exists()) {
    // 新用户：创建文档
    await createUserDocument(credential.user.uid, {
      email: credential.user.email || '',
      displayName: credential.user.displayName || '用户',
      photoURL: credential.user.photoURL,
      role: 'reader' as UserRole,
      bio: '',
      providers: [providerId],
    });
  } else {
    // 已有用户：确保 provider 在列表中
    const data = userDoc.data();
    const currentProviders: string[] = data.providers || [];
    if (!currentProviders.includes(providerId)) {
      await updateDoc(doc(db, 'users', credential.user.uid), {
        providers: arrayUnion(providerId),
        // 如果有新的 photoURL 则更新头像
        ...(credential.user.photoURL && !data.photoURL
          ? { photoURL: credential.user.photoURL }
          : {}),
        updatedAt: Timestamp.now(),
      });
    }
  }
}

/**
 * 从 AuthProvider 实例获取 provider ID 字符串
 */
function getProviderIdFromAuthProvider(provider: AuthProvider): string {
  return provider.providerId;
}
