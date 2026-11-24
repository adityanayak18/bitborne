'use client';
/** Profile: account (Google or email + verification), reminders, and testing tools. */
import { useEffect, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { TopBar } from '@/components/AppShell';
import { useHydrated, useProgress } from '@/game/progressStore';
import { signOutAndClear, useSync } from '@/game/sync/cloudSync';
import { Avatar } from '@/components/AppShell';
import {
  authErrorMessage, getIdToken, needsVerification, refreshUser, resendVerification, sendPasswordReset,
  signInWithEmail, signInWithGoogle, signUpWithEmail, useAuth,
} from '@/lib/auth';
import { cancelDailyAlarm, enableReminders, scheduleDailyAlarm } from '@/notifications';

const toTime = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const fromTime = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="panel rounded-3xl p-5"><h2 className="text-lg font-extrabold">{title}</h2>{children}</section>;
}

const inputCls = 'mt-1 w-full rounded-xl bg-black/40 px-3 py-2.5 text-white ring-1 ring-white/15 outline-none focus:ring-2 focus:ring-quest-tang';

// ─────────────────────── Account ───────────────────────

/** A small line under the account showing whether progress is saved to the cloud. */
function SyncLine() {
  const { status, lastSyncedAt } = useSync();
  const [, tick] = useState(0);
  useEffect(() => { const id = setInterval(() => tick(n => n + 1), 30_000); return () => clearInterval(id); }, []);
  const ago = lastSyncedAt ? Math.round((Date.now() - lastSyncedAt) / 60_000) : null;
  const text: Record<string, [string, string]> = {
    loading: ['text-white/60', 'Loading your progress…'],
    saving: ['text-white/60', 'Saving…'],
    synced: ['text-quest-lime', `✓ Progress saved to your account${ago ? ` · ${ago} min ago` : ''}`],
    error: ['text-quest-sun', 'Couldn’t reach the cloud. Your progress is safe on this device and will save when you’re back online.'],
  };
  const row = text[status];
  return row ? <p role="status" className={`mt-3 text-sm ${row[0]}`}>{row[1]}</p> : null;
}

function Account() {
  const { status, user, redirectError } = useAuth();
  const guestProgress = useProgress(s => s.xp > 0 || Object.keys(s.enrollments).length > 0);
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  /** Runs an auth action with a busy state and a readable error. */
  const run = async (action: () => Promise<unknown>, done?: string) => {
    setBusy(true); setMsg(null);
    try { await action(); if (done) setMsg({ ok: true, text: done }); }
    catch (e) { setMsg({ ok: false, text: authErrorMessage(e) }); }
    finally { setBusy(false); }
  };
  const note = msg && <p role={msg.ok ? 'status' : 'alert'} className={`mt-3 text-sm ${msg.ok ? 'text-quest-lime' : 'text-red-300'}`}>{msg.text}</p>;

  if (status === 'disabled') {
    return (
      <Section title="Account">
        <p className="mt-2 text-sm leading-relaxed text-white/70">You’re playing as a guest. Your progress is saved on this device.</p>
        <p className="mt-2 text-xs leading-relaxed text-white/50">Sign-in turns on once the app is connected to Firebase (the NEXT_PUBLIC_FIREBASE_* keys in the README).</p>
      </Section>
    );
  }
  if (status === 'loading') return <Section title="Account"><div className="mt-3 h-20 animate-pulse rounded-2xl bg-white/5" /></Section>;

  if (user && needsVerification(user)) {
    return (
      <Section title="Verify your email">
        <p className="mt-2 text-sm leading-relaxed text-white/70">We sent a link to <strong className="text-white">{user.email}</strong>. Open it, then come back and press the button.</p>
        <button disabled={busy} onClick={() => run(async () => { if (!(await refreshUser())) throw { code: 'bb/not-verified' }; }, 'Email verified. You’re all set.')} className="btn-quest mt-4">I’ve verified</button>
        {msg && !msg.ok ? <p role="alert" className="mt-3 text-sm text-red-300">Not verified yet. Open the link in the email first.</p> : note}
        <div className="mt-3 flex justify-between text-sm">
          <button disabled={busy} onClick={() => run(resendVerification, 'Link sent again. Check your inbox and spam folder.')} className="text-quest-tang underline-offset-4 hover:underline">Send the link again</button>
          <button disabled={busy} onClick={() => run(signOutAndClear)} className="text-white/60 underline-offset-4 hover:underline">Sign out</button>
        </div>
      </Section>
    );
  }

  if (user) {
    return (
      <Section title="Account">
        <div className="mt-3 flex items-center gap-3">
          <Avatar size={44} />
          <div className="min-w-0">
            <p className="truncate font-bold">{user.displayName ?? user.email}</p>
            {user.displayName && <p className="truncate text-sm text-white/60">{user.email}</p>}
          </div>
        </div>
        <SyncLine />
        <button disabled={busy} onClick={() => run(signOutAndClear)} className="btn-quest btn-ghost mt-4">Sign out</button>
        <p className="mt-2 text-center text-xs text-white/40">Signing out clears this device. Your progress stays in your account.</p>
        {note}
      </Section>
    );
  }

  return (
    <Section title={mode === 'signin' ? 'Sign in' : 'Create an account'}>
      <p className="mt-1 text-sm text-white/60">Optional. An account keeps your progress safe and follows you to any device.</p>
      {redirectError && !msg && <p role="alert" className="mt-3 text-sm text-red-300">{redirectError}</p>}
      {guestProgress && <p className="mt-2 rounded-xl bg-quest-lime/10 px-3 py-2 text-xs text-quest-lime ring-1 ring-quest-lime/30">Your progress on this device will be added to your account when you sign in.</p>}
      <button disabled={busy} onClick={() => run(signInWithGoogle)} className="btn-quest btn-ghost mt-4 !normal-case !tracking-normal">
        <span aria-hidden className="grid h-5 w-5 place-items-center rounded-full bg-white text-xs font-black text-black">G</span> Continue with Google
      </button>
      <p aria-hidden className="my-4 text-center text-xs uppercase tracking-widest text-white/40">or</p>
      <form onSubmit={e => { e.preventDefault(); run(() => (mode === 'signin' ? signInWithEmail(email, password) : signUpWithEmail(email, password)), mode === 'signup' ? 'Account created. Check your email for a verification link.' : undefined); }}>
        <label className="block text-sm font-bold">Email
          <input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className={inputCls} />
        </label>
        <label className="mt-3 block text-sm font-bold">Password
          <input type="password" required minLength={6} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} value={password} onChange={e => setPassword(e.target.value)} className={inputCls} />
        </label>
        <button type="submit" disabled={busy} className="btn-quest btn-tang mt-4">{busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}</button>
      </form>
      {note}
      <div className="mt-4 flex justify-between text-sm">
        <button onClick={() => { setMode(m => (m === 'signin' ? 'signup' : 'signin')); setMsg(null); }} className="text-quest-tang underline-offset-4 hover:underline">
          {mode === 'signin' ? 'Create an account' : 'I already have an account'}
        </button>
        {mode === 'signin' && (
          <button disabled={busy || !email} onClick={() => run(() => sendPasswordReset(email), 'Password reset email sent.')} className="text-white/60 underline-offset-4 hover:underline disabled:opacity-40">Forgot password?</button>
        )}
      </div>
    </Section>
  );
}

// ─────────────────────── Reminders ───────────────────────

function Reminders() {
  const prefs = useProgress(s => s.notifPrefs);
  const setPrefs = useProgress(s => s.setNotifPrefs);
  const [msg, setMsg] = useState<string | null>(null);

  const turnOn = async () => {
    setMsg('Turning on reminders…');
    const res = await enableReminders(prefs.reminderMinute, getIdToken);
    setPrefs({ enabled: res.ok || prefs.enabled });
    setMsg(res.message);
  };
  const setTime = (minute: number) => {
    setPrefs({ reminderMinute: minute });
    scheduleDailyAlarm(minute).catch(() => { /* web: the server sends reminders instead */ });
  };
  const toggle = (enabled: boolean) => {
    setPrefs({ enabled });
    if (!enabled) cancelDailyAlarm().catch(() => {});
  };

  return (
    <Section title="Reminders">
      <label className="mt-3 flex items-center justify-between gap-3 text-sm font-bold">
        Reminders on
        <input type="checkbox" checked={prefs.enabled} onChange={e => toggle(e.target.checked)} className="h-5 w-5 accent-[#c8ff2e]" />
      </label>
      <label className="mt-3 flex items-center justify-between gap-3 text-sm font-bold">
        Study time
        <input type="time" value={toTime(prefs.reminderMinute)} onChange={e => e.target.value && setTime(fromTime(e.target.value))} className={`${inputCls} !mt-0 !w-auto`} />
      </label>
      <div className="mt-3 flex items-center justify-between gap-3 text-sm font-bold">
        <span id="quiet-label">Quiet hours</span>
        <span className="flex items-center gap-2" role="group" aria-labelledby="quiet-label">
          <input type="time" aria-label="Quiet hours start" value={toTime(prefs.quietStartMinute)} onChange={e => e.target.value && setPrefs({ quietStartMinute: fromTime(e.target.value) })} className={`${inputCls} !mt-0 !w-auto`} />
          <span aria-hidden className="text-white/50">to</span>
          <input type="time" aria-label="Quiet hours end" value={toTime(prefs.quietEndMinute)} onChange={e => e.target.value && setPrefs({ quietEndMinute: fromTime(e.target.value) })} className={`${inputCls} !mt-0 !w-auto`} />
        </span>
      </div>
      <label className="mt-3 flex items-center justify-between gap-3 text-sm font-bold">
        Boss fight teasers
        <input type="checkbox" checked={prefs.bossTeasers} onChange={e => setPrefs({ bossTeasers: e.target.checked })} className="h-5 w-5 accent-[#c8ff2e]" />
      </label>
      <button onClick={turnOn} className="btn-quest btn-pink mt-5">Allow notifications on this device</button>
      {msg && <p role="status" className="mt-2 text-center text-xs text-white/60">{msg}</p>}
    </Section>
  );
}

// ─────────────────────── Testing ───────────────────────

function Testing() {
  const { unlockAll, setUnlockAll, resetProgress } = useProgress(useShallow(s => ({ unlockAll: s.unlockAll, setUnlockAll: s.setUnlockAll, resetProgress: s.resetProgress })));
  const [confirming, setConfirming] = useState(false);
  return (
    <Section title="Testing tools">
      <label className="mt-3 flex items-start justify-between gap-3 text-sm">
        <span><span className="font-bold">Unlock days early</span><span className="mt-0.5 block text-xs text-white/50">Normally one day opens per calendar day. Turn this on to play straight through a track.</span></span>
        <input type="checkbox" checked={unlockAll} onChange={e => setUnlockAll(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#c8ff2e]" />
      </label>
      {confirming ? (
        <div role="alertdialog" aria-label="Reset all progress?" className="mt-4 rounded-2xl bg-red-500/10 p-4 ring-1 ring-red-400/40">
          <p className="text-sm">This deletes your XP, streak, achievements and track progress on this device. It can’t be undone.</p>
          <div className="mt-3 flex gap-2">
            <button onClick={() => setConfirming(false)} className="btn-quest btn-ghost">Keep my progress</button>
            <button onClick={() => { resetProgress(); setConfirming(false); }} className="btn-quest btn-ember">Reset</button>
          </div>
        </div>
      ) : <button onClick={() => setConfirming(true)} className="mt-4 text-sm text-red-300 underline-offset-4 hover:underline">Reset all progress…</button>}
    </Section>
  );
}

/**
 * Testing tools are for the developer, not players. They show on localhost, or on the live
 * site after opening /profile/?testing=1 once (remembered on that device; ?testing=0 hides them).
 */
function useTestingTools(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const flag = new URLSearchParams(window.location.search).get('testing');
    try {
      if (flag === '1') localStorage.setItem('bitborne-testing', '1');
      if (flag === '0') localStorage.removeItem('bitborne-testing');
      const local = ['localhost', '127.0.0.1'].includes(window.location.hostname);
      setOn(local || localStorage.getItem('bitborne-testing') === '1');
    } catch { setOn(false); }
  }, []);
  return on;
}

export default function ProfilePage() {
  const hydrated = useHydrated();
  const testing = useTestingTools();
  return (
    <main className="mx-auto flex max-w-md flex-col gap-5 px-4 py-6">
      <TopBar />
      <h1 className="text-3xl font-extrabold tracking-tight">Profile</h1>
      <Account />
      {hydrated && <><Reminders />{testing && <Testing />}</>}
    </main>
  );
}
