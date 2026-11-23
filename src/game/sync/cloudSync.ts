/**
 * Cloud sync: keeps the player's progress in Firestore at users/{uid}/data/progress.
 *
 *   sign in   → read the account's copy, merge it with this device's (merge.ts), save the result
 *   play      → every change is saved to the account a moment later (debounced)
 *   elsewhere → changes made on another device arrive live and are merged in
 *   sign out  → pending changes are saved, then this device goes back to a fresh guest state,
 *               so the next person on this device doesn't inherit (or merge into) your progress
 *
 * The Firestore rules only let a signed-in user read and write their own users/{uid} folder.
 *
 * Web only for now: on the native apps sign-in runs through a Capacitor plugin whose session
 * the Firestore web SDK can't see. Native sync is a later step (see README).
 */
import { Capacitor } from '@capacitor/core';
import type { Firestore, Unsubscribe } from 'firebase/firestore';
import { create } from 'zustand';
import { firebaseApp, needsVerification, signOut, useAuth } from '@/lib/auth';
import { useProgress } from '../progressStore';
import { isEmptyProgress, mergeProgress, pickSynced, stableKey, type SyncedProgress } from './merge';

type SyncStatus = 'off' | 'loading' | 'synced' | 'saving' | 'error';

interface SyncState {
  status: SyncStatus;
  /** True once the account's copy has been loaded on this sign-in (or there is no account). */
  ready: boolean;
  lastSyncedAt: number | null;
}
export const useSync = create<SyncState>(() => ({ status: 'off', ready: true, lastSyncedAt: null }));

const SAVE_DELAY_MS = 1500;
const SCHEMA = 1;

let db: Firestore | null = null;
let uid: string | null = null;
let stopRemote: Unsubscribe | null = null;
let stopLocal: (() => void) | null = null;
let saveTimer: ReturnType<typeof setTimeout> | null = null;
/** The last state written to or read from the account, so unchanged state isn't re-saved. */
let lastRemoteKey = '';

const sdk = () => import('firebase/firestore');
const current = (): SyncedProgress => pickSynced(useProgress.getState());

async function docRef() {
  const { doc } = await sdk();
  return doc(db!, 'users', uid!, 'data', 'progress');
}

/** Firestore keeps no `undefined`; strip it so writes never fail on an optional field. */
const clean = (p: SyncedProgress) => JSON.parse(JSON.stringify(p)) as SyncedProgress;

async function save(): Promise<void> {
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
  if (!db || !uid) return;
  const data = clean(current());
  const key = stableKey(data);
  if (key === lastRemoteKey) return;
  useSync.setState({ status: 'saving' });
  try {
    const { setDoc, serverTimestamp } = await sdk();
    await setDoc(await docRef(), { ...data, schema: SCHEMA, updatedAt: serverTimestamp() });
    lastRemoteKey = key;
    useSync.setState({ status: 'synced', lastSyncedAt: Date.now() });
  } catch (err) {
    console.warn('[sync] save failed', err);
    useSync.setState({ status: 'error' });
  }
}

const scheduleSave = () => {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => void save(), SAVE_DELAY_MS);
};

/** Folds a copy from the account into this device. Writes to the store only if something changed. */
function absorb(remote: SyncedProgress | null) {
  const local = current();
  const merged = mergeProgress(local, remote);
  if (remote) lastRemoteKey = stableKey(clean(remote));
  if (stableKey(merged) !== stableKey(local)) useProgress.setState(merged);
  return merged;
}

const readRemote = (data: Record<string, unknown> | undefined): SyncedProgress | null => {
  if (!data) return null;
  const { schema: _s, updatedAt: _u, ...rest } = data;
  return rest as unknown as SyncedProgress;
};

async function start(userId: string) {
  if (uid === userId) return;
  await stop();
  uid = userId;
  useSync.setState({ status: 'loading', ready: false });
  try {
    const { getFirestore, getDoc, onSnapshot } = await sdk();
    db = getFirestore(await firebaseApp());
    const ref = await docRef();

    // 1. First load: merge the account into this device, then save the combined result.
    const snap = await getDoc(ref);
    if (uid !== userId) return; // signed out while loading
    absorb(readRemote(snap.data()));
    useSync.setState({ ready: true });
    await save();
    if (useSync.getState().status !== 'error') useSync.setState({ status: 'synced', lastSyncedAt: Date.now() });

    // 2. Live: changes from other devices.
    stopRemote = onSnapshot(ref, s => {
      if (s.metadata.hasPendingWrites || !s.exists()) return; // our own write echoing back
      const remote = readRemote(s.data());
      if (remote && stableKey(clean(remote)) !== stableKey(clean(current()))) {
        absorb(remote);
        scheduleSave(); // the merge may hold things the other device didn't have
      }
    }, err => { console.warn('[sync] listen failed', err); useSync.setState({ status: 'error' }); });

    // 3. Local changes → save shortly after.
    stopLocal = useProgress.subscribe(() => scheduleSave());
  } catch (err) {
    console.warn('[sync] start failed', err);
    useSync.setState({ status: 'error', ready: true });
  }
}

async function stop() {
  stopRemote?.(); stopRemote = null;
  stopLocal?.(); stopLocal = null;
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
  uid = null; lastRemoteKey = '';
  useSync.setState({ status: 'off', ready: true });
}

let started = false;
/**
 * Starts syncing whenever a verified user is signed in. Call once at startup, after initAuth.
 * Waits for saved progress to load first, so a sign-in never merges into an empty store by mistake.
 */
export function initCloudSync() {
  if (started || typeof window === 'undefined' || Capacitor.isNativePlatform()) return;
  started = true;

  const react = () => {
    const { status, user } = useAuth.getState();
    if (status === 'loading') { useSync.setState({ ready: false }); return; }
    if (status === 'signedIn' && user && !needsVerification(user)) void start(user.uid);
    else void stop();
  };
  const go = () => { react(); useAuth.subscribe(react); };
  if (useProgress.persist.hasHydrated()) go(); else useProgress.persist.onFinishHydration(go);

  // Save straight away when the tab is hidden or closed, instead of waiting for the timer.
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && saveTimer) void save(); });
}

/**
 * Sign out from the app: save what's pending, sign out, and reset this device to a fresh guest.
 * Your progress stays in your account and comes back when you sign in again.
 */
export async function signOutAndClear() {
  const wasSyncing = !!uid;
  await save();
  await stop();
  await signOut();
  if (wasSyncing) useProgress.getState().resetProgress();
}

/** True when this device has progress that would be merged into an account on sign-in. */
export const hasGuestProgress = () => !isEmptyProgress(current());
