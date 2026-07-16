import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  type UserCredential,
} from 'firebase/auth';
import { doc, setDoc, getDoc, Timestamp } from 'firebase/firestore';
import { auth, db, googleProvider } from './firebase';
import type { User, UserRole } from '../types';

/**
 * 邮箱 + 密码登录
 */
export async function loginWithEmail(email: string, password: string): Promise<UserCredential> {
  return signInWithEmailAndPassword(auth, email, password);
}

/**
 * 邮箱 + 密码注册
 * 同时在 Firestore 中创建用户文档
 */
export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<UserCredential> {
  const credential = await createUserWithEmailAndPassword(auth, email, password);

  // 更新 Firebase Auth 的显示名称
  await updateProfile(credential.user, { displayName });

  // 在 Firestore 中创建用户文档
  await createUserDocument(credential.user.uid, {
    email,
    displayName,
    photoURL: null,
    role: 'reader' as UserRole, // 默认注册为读者
    bio: '',
  });

  return credential;
}

/**
 * Google OAuth 登录
 */
export async function loginWithGoogle(): Promise<UserCredential> {
  const credential = await signInWithPopup(auth, googleProvider);

  // 检查用户文档是否已存在，不存在则创建
  const userDoc = await getDoc(doc(db, 'users', credential.user.uid));
  if (!userDoc.exists()) {
    await createUserDocument(credential.user.uid, {
      email: credential.user.email || '',
      displayName: credential.user.displayName || '用户',
      photoURL: credential.user.photoURL,
      role: 'reader' as UserRole,
      bio: '',
    });
  }

  return credential;
}

/**
 * 登出
 */
export async function logout(): Promise<void> {
  return signOut(auth);
}

/**
 * 发送密码重置邮件
 */
export async function resetPassword(email: string): Promise<void> {
  return sendPasswordResetEmail(auth, email);
}

/**
 * 更新用户 Firestore 文档
 */
export async function updateUserProfile(
  uid: string,
  data: { displayName?: string; bio?: string; photoURL?: string }
): Promise<void> {
  const userRef = doc(db, 'users', uid);

  // 同时更新 Firebase Auth 的 displayName
  if (data.displayName) {
    const currentUser = auth.currentUser;
    if (currentUser) {
      await updateProfile(currentUser, { displayName: data.displayName });
    }
  }

  await setDoc(userRef, { ...data, updatedAt: Timestamp.now() }, { merge: true });
}

/**
 * 获取用户角色
 */
export async function getUserRole(uid: string): Promise<UserRole | null> {
  const userDoc = await getDoc(doc(db, 'users', uid));
  if (!userDoc.exists()) return null;
  return (userDoc.data() as User).role;
}

/**
 * 查看当前用户是否是作者或管理员
 */
export function canPublish(role: string | null): boolean {
  return role === 'author' || role === 'admin';
}

/**
 * 内部：创建 Firestore 用户文档
 */
async function createUserDocument(
  uid: string,
  data: {
    email: string;
    displayName: string;
    photoURL: string | null;
    role: UserRole;
    bio: string;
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
