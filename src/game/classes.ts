/**
 * School classes.
 *
 *   A teacher (signed in with Google or a verified email) creates a class and gets a short
 *   code. Students type the code and their first name: they get an anonymous account (no
 *   email, no password, nothing else asked), and a small progress summary is shared with the
 *   teacher. Firestore layout (rules in firestore.rules):
 *
 *     classes/{code}                { name, teacherUid, teacherName, createdAt }
 *     classes/{code}/members/{uid}  { name, xp, level, streak, tasksCompleted, weekTasks,
 *                                     weekMinutes, track, lastActive, joinedAt }
 *
 * Only the teacher of a class can read its members; each student can only write their own
 * summary. Web only for now, like cloud sync.
 */
import { Capacitor } from '@capacitor/core';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { firebaseApp, signInAsStudent, useAuth } from '@/lib/auth';
import { getRoadmap } from './content/catalog';
import { addDays, levelFromXp, localDayKey } from './engine';
import { useProgress } from './progressStore';

export interface ClassInfo { code: string; name: string; teacherUid: string; teacherName: string; createdAt: number }
export interface Member {
  uid: string; name: string; xp: number; level: number; streak: number; tasksCompleted: number;
  weekTasks: number; weekMinutes: number; track: string | null; lastActive: number; joinedAt: number;
}

/** The class this device's student belongs to (saved on the device). */
interface ClassState { code: string | null; className: string | null; studentName: string | null }
export const useMyClass = create<ClassState>()(persist(
  () => ({ code: null, className: null, studentName: null }) as ClassState,
  { name: 'bitborne-class', storage: createJSONStorage(() => localStorage) },
));

export const classesSupported = () => !Capacitor.isNativePlatform();

const fs = () => import('firebase/firestore');
async function db() {
  const { getFirestore } = await fs();
  return getFirestore(await firebaseApp());
}

// No 0/O or 1/I/L, so a code read off a whiteboard can't be mistyped.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => ALPHABET[b % ALPHABET.length]).join('');
export const normalizeCode = (raw: string) => raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
/** First name only, letters and spaces, short. */
export const cleanName = (raw: string) => raw.replace(/[^\p{L}\p{M} '-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 20);

// ─────────────────────── Teacher ───────────────────────

export async function createClass(name: string): Promise<ClassInfo> {
  const user = useAuth.getState().user;
  if (!user) throw new Error('Sign in first.');
  const { doc, getDoc, setDoc } = await fs();
  const d = await db();
  for (let i = 0; i < 5; i++) {
    const code = newCode();
    const ref = doc(d, 'classes', code);
    if ((await getDoc(ref)).exists()) continue;
    const info: ClassInfo = { code, name: name.trim().slice(0, 40) || 'My class', teacherUid: user.uid, teacherName: user.displayName ?? 'Teacher', createdAt: Date.now() };
    const { code: _c, ...data } = info;
    await setDoc(ref, data);
    return info;
  }
  throw new Error('Couldn’t make a class code. Try again.');
}

export async function myClasses(): Promise<ClassInfo[]> {
  const user = useAuth.getState().user;
  if (!user) return [];
  const { collection, getDocs, query, where } = await fs();
  const snap = await getDocs(query(collection(await db(), 'classes'), where('teacherUid', '==', user.uid)));
  return snap.docs.map(d => ({ code: d.id, ...(d.data() as Omit<ClassInfo, 'code'>) })).sort((a, b) => b.createdAt - a.createdAt);
}

export async function classMembers(code: string): Promise<Member[]> {
  const { collection, getDocs } = await fs();
  const snap = await getDocs(collection(await db(), 'classes', code, 'members'));
  return snap.docs.map(d => ({ uid: d.id, ...(d.data() as Omit<Member, 'uid'>) }));
}

export async function removeMember(code: string, uid: string) {
  const { deleteDoc, doc } = await fs();
  await deleteDoc(doc(await db(), 'classes', code, 'members', uid));
}

export async function deleteClass(code: string) {
  const { deleteDoc, doc } = await fs();
  for (const m of await classMembers(code)) await removeMember(code, m.uid);
  await deleteDoc(doc(await db(), 'classes', code));
}

// ─────────────────────── Student ───────────────────────

/** A short summary of this player's progress: all the teacher sees. */
function summary(): Omit<Member, 'uid' | 'name' | 'joinedAt'> {
  const s = useProgress.getState();
  const today = localDayKey(new Date(), s.timeZone);
  let weekTasks = 0, weekMinutes = 0;
  for (let i = 0; i < 7; i++) {
    const row = s.daily[addDays(today, -i)];
    weekTasks += row?.tasks ?? 0; weekMinutes += row?.minutes ?? 0;
  }
  return {
    xp: s.xp, level: levelFromXp(s.xp), streak: s.streak.current, tasksCompleted: s.counters.tasksCompleted,
    weekTasks, weekMinutes, track: getRoadmap(s.activeRoadmapId ?? undefined)?.title ?? null, lastActive: Date.now(),
  };
}

export async function joinClass(rawCode: string, rawName: string): Promise<void> {
  const code = normalizeCode(rawCode), name = cleanName(rawName);
  if (code.length !== 6) throw new Error('Class codes have 6 letters and numbers.');
  if (!name) throw new Error('Type your first name.');
  if (useAuth.getState().status !== 'signedIn') await signInAsStudent();
  // Wait for the account to be ready (anonymous sign-in publishes it asynchronously).
  for (let i = 0; i < 50 && useAuth.getState().status !== 'signedIn'; i++) await new Promise(r => setTimeout(r, 100));
  const user = useAuth.getState().user;
  if (!user) throw new Error('Couldn’t sign in. Check your internet and try again.');
  const { doc, getDoc, setDoc } = await fs();
  const d = await db();
  const cls = await getDoc(doc(d, 'classes', code));
  if (!cls.exists()) throw new Error('No class has that code. Check it with your teacher.');
  await setDoc(doc(d, 'classes', code, 'members', user.uid), { name, joinedAt: Date.now(), ...summary() });
  useMyClass.setState({ code, className: (cls.data() as ClassInfo).name, studentName: name });
}

export async function leaveClass() {
  const { code } = useMyClass.getState();
  const user = useAuth.getState().user;
  if (code && user) { try { await removeMember(code, user.uid); } catch { /* already removed by the teacher */ } }
  useMyClass.setState({ code: null, className: null, studentName: null });
}

let started = false;
let timer: ReturnType<typeof setTimeout> | null = null;
/** Keeps the teacher's view up to date: sends the summary a little after progress changes. */
export function initClassSync() {
  if (started || typeof window === 'undefined' || !classesSupported()) return;
  started = true;
  const push = async () => {
    const { code, studentName } = useMyClass.getState();
    const user = useAuth.getState().user;
    if (!code || !studentName || !user) return;
    try {
      const { doc, setDoc } = await fs();
      await setDoc(doc(await db(), 'classes', code, 'members', user.uid), { name: studentName, ...summary() }, { merge: true });
    } catch { /* offline, or removed from the class: try again on the next change */ }
  };
  useProgress.subscribe(() => { if (timer) clearTimeout(timer); timer = setTimeout(push, 4000); });
  useAuth.subscribe(s => { if (s.status === 'signedIn') push(); });
}
