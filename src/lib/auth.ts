/**
 * Authentication: Firebase Auth with Google sign-in and email/password + verification links.
 *
 *  • Web     → Firebase JS SDK (popup for Google).
 *  • Native  → @capacitor-firebase/authentication, because Google blocks OAuth inside
 *              embedded WebViews. The plugin owns the session; the JS SDK is not used there.
 *
 * Accounts are OPTIONAL. Without Firebase keys (NEXT_PUBLIC_FIREBASE_*) the app runs in
 * guest mode: progress is kept on the device and nothing here makes a network call.
 */
import { Capacitor } from '@capacitor/core';
import { create } from 'zustand';

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
};

/** On native the keys live in google-services.json / GoogleService-Info.plist instead. */
export const authConfigured = Capacitor.isNativePlatform() || !!(config.apiKey && config.authDomain && config.projectId && config.appId);

export interface AuthUser {
  uid: string; email: string | null; displayName: string | null; photoUrl: string | null;
  emailVerified: boolean;
  /** True for email/password accounts, which must verify their address. */
  usesPassword: boolean;
  /** A student's class account: no email, no password (see src/game/classes.ts). */
  anonymous: boolean;
}

interface AuthState {
  status: 'disabled' | 'loading' | 'signedOut' | 'signedIn';
  user: AuthUser | null;
  /** A Google sign-in that came back from the redirect with an error, shown once on the Profile screen. */
  redirectError: string | null;
}
export const useAuth = create<AuthState>(() => ({ status: authConfigured ? 'loading' : 'disabled', user: null, redirectError: null }));

/** Email/password accounts can't use account features until the address is verified. */
export const needsVerification = (u: AuthUser | null) => !!u && u.usesPassword && !u.emailVerified;

const native = () => Capacitor.isNativePlatform();
const plugin = async () => (await import('@capacitor-firebase/authentication')).FirebaseAuthentication;

/** The shared Firebase app (web SDK). Used by auth here and by cloud sync. */
export async function firebaseApp() {
  const { getApps, initializeApp } = await import('firebase/app');
  return getApps()[0] ?? initializeApp(config);
}

async function web() {
  const sdk = await import('firebase/auth');
  return { sdk, auth: sdk.getAuth(await firebaseApp()) };
}

interface RawUser {
  uid: string; email: string | null; displayName: string | null; emailVerified: boolean;
  photoURL?: string | null; photoUrl?: string | null; providerData: { providerId: string }[];
  isAnonymous?: boolean;
}
const toUser = (u: RawUser | null): AuthUser | null => u && {
  uid: u.uid, email: u.email, displayName: u.displayName, photoUrl: u.photoURL ?? u.photoUrl ?? null,
  emailVerified: u.emailVerified, usesPassword: u.providerData.some(p => p.providerId === 'password'),
  anonymous: u.isAnonymous ?? (!u.email && u.providerData.length === 0),
};
const publish = (u: RawUser | null) => useAuth.setState({ status: u ? 'signedIn' : 'signedOut', user: toUser(u) });

let started = false;
/** Start listening for sign-in changes. Call once at startup; does nothing in guest mode. */
export async function initAuth() {
  if (started || !authConfigured) return;
  started = true;
  try {
    if (native()) {
      const p = await plugin();
      await p.addListener('authStateChange', e => publish(e.user as RawUser | null));
      publish((await p.getCurrentUser()).user as RawUser | null);
    } else {
      const { sdk, auth } = await web();
      sdk.onAuthStateChanged(auth, u => publish(u as RawUser | null));
      // Coming back from a redirect sign-in (phones): the user is picked up by onAuthStateChanged;
      // here we only catch a failure so it can be shown instead of silently doing nothing.
      sdk.getRedirectResult(auth).catch(err => useAuth.setState({ redirectError: authErrorMessage(err) }));
    }
  } catch {
    useAuth.setState({ status: 'signedOut', user: null });
  }
}

/**
 * Phones and tablets sign in by redirecting the whole page to Google and back. Pop-ups there open
 * as a separate tab (or a separate in-app browser) that often can't hand the result back, which
 * shows up as "Sign-in was cancelled". Computers keep the pop-up, which doesn't leave the page.
 */
const preferRedirect = () =>
  /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || window.matchMedia?.('(pointer: coarse)').matches;

export async function signInWithGoogle() {
  if (native()) { await (await plugin()).signInWithGoogle(); return; }
  const { sdk, auth } = await web();
  const provider = new sdk.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  useAuth.setState({ redirectError: null });
  if (preferRedirect()) { await sdk.signInWithRedirect(auth, provider); return; }
  try {
    await sdk.signInWithPopup(auth, provider);
  } catch (err) {
    // Pop-ups blocked or unsupported here: fall back to the redirect.
    const code = (err as { code?: string }).code;
    if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
      await sdk.signInWithRedirect(auth, provider);
      return;
    }
    throw err;
  }
}

/**
 * A student joining a class: an anonymous account, so children never need an email address or
 * password. (Turn on Firebase console → Authentication → Sign-in method → Anonymous.)
 */
export async function signInAsStudent() {
  if (native()) { await (await plugin()).signInAnonymously(); return; }
  const { sdk, auth } = await web();
  await sdk.signInAnonymously(auth);
}

/** Creates the account and emails a verification link. */
export async function signUpWithEmail(email: string, password: string) {
  if (native()) {
    const p = await plugin();
    await p.createUserWithEmailAndPassword({ email, password });
    await p.sendEmailVerification();
    return;
  }
  const { sdk, auth } = await web();
  const { user } = await sdk.createUserWithEmailAndPassword(auth, email, password);
  await sdk.sendEmailVerification(user);
}

export async function signInWithEmail(email: string, password: string) {
  if (native()) { await (await plugin()).signInWithEmailAndPassword({ email, password }); return; }
  const { sdk, auth } = await web();
  await sdk.signInWithEmailAndPassword(auth, email, password);
}

export async function resendVerification() {
  if (native()) { await (await plugin()).sendEmailVerification(); return; }
  const { sdk, auth } = await web();
  if (auth.currentUser) await sdk.sendEmailVerification(auth.currentUser);
}

/** Re-reads the account after the user clicks the link in their email. Returns the fresh verified flag. */
export async function refreshUser(): Promise<boolean> {
  if (native()) {
    const p = await plugin();
    await p.reload();
    const { user } = await p.getCurrentUser();
    publish(user as RawUser | null);
    return !!user?.emailVerified;
  }
  const { auth } = await web();
  await auth.currentUser?.reload();
  publish(auth.currentUser as RawUser | null);
  return !!auth.currentUser?.emailVerified;
}

export async function sendPasswordReset(email: string) {
  if (native()) { await (await plugin()).sendPasswordResetEmail({ email }); return; }
  const { sdk, auth } = await web();
  await sdk.sendPasswordResetEmail(auth, email);
}

export async function signOut() {
  if (native()) { await (await plugin()).signOut(); return; }
  const { sdk, auth } = await web();
  await sdk.signOut(auth);
}

/**
 * Firebase ID token for the signed-in, verified user, or null.
 * Callers treat null as "offline mode": progress stays local and nothing is sent to the API.
 */
export async function getIdToken(): Promise<string | null> {
  const { status, user } = useAuth.getState();
  if (status !== 'signedIn' || needsVerification(user)) return null;
  try {
    if (native()) return (await (await plugin()).getIdToken()).token;
    const { auth } = await web();
    return (await auth.currentUser?.getIdToken()) ?? null;
  } catch {
    return null;
  }
}

const MESSAGES: Record<string, string> = {
  'auth/invalid-email': 'That email address doesn’t look right.',
  'auth/missing-password': 'Enter a password.',
  'auth/weak-password': 'Use a password with at least 6 characters.',
  'auth/email-already-in-use': 'There’s already an account with that email. Try signing in.',
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/wrong-password': 'Wrong email or password.',
  'auth/user-not-found': 'Wrong email or password.',
  'auth/too-many-requests': 'Too many attempts. Wait a minute and try again.',
  'auth/network-request-failed': 'No connection. Check your internet and try again.',
  'auth/popup-closed-by-user': 'Sign-in was cancelled.',
  'auth/cancelled-popup-request': 'Sign-in was cancelled.',
  'auth/popup-blocked': 'Your browser blocked the sign-in window. Allow pop-ups and try again.',
  'auth/unauthorized-domain': 'Sign-in isn’t allowed on this web address yet.',
  'auth/web-storage-unsupported': 'This browser is blocking sign-in storage. Open the site in Chrome or Safari and try again.',
  'auth/admin-restricted-operation': 'Class accounts aren’t switched on yet. Ask your teacher.',
  'auth/operation-not-allowed': 'Class accounts aren’t switched on yet. Ask your teacher.',
  'auth/account-exists-with-different-credential': 'This email already has an account with a different sign-in method. Try email and password.',
};

/** Turns a Firebase error into a sentence a person can act on. */
export function authErrorMessage(err: unknown): string {
  const code = (err as { code?: string } | null)?.code ?? '';
  return MESSAGES[code] ?? 'Something went wrong. Please try again.';
}
