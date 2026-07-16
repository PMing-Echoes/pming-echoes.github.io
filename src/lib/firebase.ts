import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, GithubAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

/**
 * Firebase 配置
 * 所有配置值从环境变量中读取
 * 构建时 Vite 会将 VITE_* 前缀的变量注入到代码中
 */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

/**
 * 检查 Firebase 配置是否完整
 */
export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId
  );
}

/**
 * 获取 Firebase 配置中缺失的字段
 */
export function getMissingConfigFields(): string[] {
  const fields: string[] = [];
  if (!firebaseConfig.apiKey) fields.push('VITE_FIREBASE_API_KEY');
  if (!firebaseConfig.authDomain) fields.push('VITE_FIREBASE_AUTH_DOMAIN');
  if (!firebaseConfig.projectId) fields.push('VITE_FIREBASE_PROJECT_ID');
  return fields;
}

// 即使配置不完整也初始化，避免运行时错误
// 实际使用时会检查配置是否有效
const app = initializeApp(firebaseConfig);

/** Firebase Auth 实例 */
export const auth = getAuth(app);

/** Firestore 数据库实例 */
export const db = getFirestore(app);

/** Google 登录 Provider */
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

/** GitHub 登录 Provider */
export const githubProvider = new GithubAuthProvider();
githubProvider.addScope('user:email');

export default app;
