'use client';
/**
 * Teacher dashboard: make a class, share its code, and see how each student is doing this week.
 * Needs a Google account or a verified email (see the Firestore rules for classes).
 */
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { Page, TopBar } from '@/components/AppShell';
import { classesSupported, classMembers, createClass, deleteClass, myClasses, removeMember, type ClassInfo, type Member } from '@/game/classes';
import { authConfigured, needsVerification, useAuth } from '@/lib/auth';

const inputCls = 'mt-1 w-full rounded-xl bg-black/40 px-3 py-2.5 text-white ring-1 ring-white/15 outline-none focus:ring-2 focus:ring-[var(--accent)]';

function ago(ms: number): string {
  const m = Math.round((Date.now() - ms) / 60_000);
  if (m < 2) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d === 1 ? 'yesterday' : `${d} days ago`;
}

function Panel({ title, children, right }: { title: string; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <section className="panel rounded-3xl p-5 lg:rounded-[2rem] lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-extrabold lg:text-xl">{title}</h2>{right}</div>
      {children}
    </section>
  );
}

/** The class code, huge, for a projector or whiteboard. */
function BigCode({ cls, onClose }: { cls: ClassInfo; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <motion.div role="dialog" aria-label={`Class code for ${cls.name}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[80] grid place-items-center bg-[#140b05]/90 p-6" onClick={onClose}>
      <div className="parchment w-full max-w-3xl p-8 text-center lg:p-12">
        <p className="ink-soft text-lg font-bold">Join <strong>{cls.name}</strong> on Bitborne</p>
        <p className="ink-soft mt-1">Open <strong>bitborne.openarc.in</strong> → Profile → School class, and type:</p>
        <p className="mt-6 font-mono text-6xl font-black tracking-[0.25em] sm:text-8xl">{cls.code}</p>
        <button onClick={onClose} className="btn-quest btn-tang mx-auto mt-8 !w-auto !px-8">Close</button>
      </div>
    </motion.div>
  );
}

function Roster({ cls, onDeleted }: { cls: ClassInfo; onDeleted: () => void }) {
  const [members, setMembers] = useState<Member[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [big, setBig] = useState(false);
  const load = useCallback(async () => {
    setErr(null);
    try { setMembers((await classMembers(cls.code)).sort((a, b) => b.weekTasks - a.weekTasks || b.xp - a.xp)); }
    catch { setErr('Couldn’t load the students. Check your internet and try again.'); }
  }, [cls.code]);
  useEffect(() => { setMembers(null); load(); }, [load]);

  const remove = async (m: Member) => {
    if (!confirm(`Remove ${m.name} from ${cls.name}? Their own progress is kept.`)) return;
    await removeMember(cls.code, m.uid).catch(() => {});
    load();
  };
  const drop = async () => {
    if (!confirm(`Delete the class ${cls.name}? Students keep their own progress, but you won’t see it any more.`)) return;
    await deleteClass(cls.code).catch(() => {});
    onDeleted();
  };

  return (
    <Panel title={cls.name} right={
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => setBig(true)} className="rounded-xl bg-black/40 px-3 py-2 font-mono text-lg font-black tracking-[0.25em] ring-1 ring-white/15 hover:ring-white/40" aria-label={`Class code ${cls.code}. Show it big`}>{cls.code}</button>
        <button onClick={load} className="btn-quest btn-ghost !w-auto !px-4 !py-2 !text-sm">Refresh</button>
      </div>
    }>
      <p className="mt-1 text-sm text-white/60">Students join from Profile → School class with the code. Tap the code to show it big on a projector.</p>
      {err && <p role="alert" className="mt-3 text-sm text-red-300">{err}</p>}
      {!members ? <div className="mt-4 h-24 animate-pulse rounded-2xl bg-white/5" /> : members.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-black/25 px-4 py-6 text-center text-white/70">No students yet. Share the code <strong className="font-mono">{cls.code}</strong> with your class.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-xs uppercase tracking-widest text-white/50">
              <tr><th className="py-2 pr-3">Student</th><th className="pr-3">Level</th><th className="pr-3">Streak</th><th className="pr-3">This week</th><th className="pr-3">Total tasks</th><th className="pr-3">Track</th><th className="pr-3">Last active</th><th /></tr>
            </thead>
            <tbody>
              {members.map(m => {
                const idle = Date.now() - m.lastActive > 7 * 86_400_000;
                return (
                  <tr key={m.uid} className="border-t border-white/10">
                    <td className="py-2.5 pr-3 font-bold">{m.name}</td>
                    <td className="pr-3 font-mono">{m.level}</td>
                    <td className="pr-3 font-mono">{m.streak} day{m.streak === 1 ? '' : 's'}</td>
                    <td className="pr-3 font-mono">{m.weekTasks} task{m.weekTasks === 1 ? '' : 's'} · {m.weekMinutes} min</td>
                    <td className="pr-3 font-mono">{m.tasksCompleted}</td>
                    <td className="max-w-[12rem] truncate pr-3 text-white/80">{m.track ?? '—'}</td>
                    <td className={`pr-3 ${idle ? 'text-quest-sun' : 'text-white/70'}`}>{ago(m.lastActive)}</td>
                    <td className="text-right"><button onClick={() => remove(m)} className="text-xs text-white/50 underline-offset-4 hover:text-white hover:underline">Remove</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-white/50">{members.length} student{members.length === 1 ? '' : 's'} · yellow “last active” means no activity for over a week.</p>
        </div>
      )}
      <button onClick={drop} className="mt-5 text-xs text-white/40 underline-offset-4 hover:text-red-300 hover:underline">Delete this class</button>
      <AnimatePresence>{big && <BigCode cls={cls} onClose={() => setBig(false)} />}</AnimatePresence>
    </Panel>
  );
}

export default function TeacherPage() {
  const { status, user } = useAuth();
  const [classes, setClasses] = useState<ClassInfo[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const teacher = status === 'signedIn' && user && !user.anonymous && !needsVerification(user);

  const load = useCallback(async () => {
    try { const list = await myClasses(); setClasses(list); setOpen(o => o ?? list[0]?.code ?? null); }
    catch { setErr('Couldn’t load your classes. Check your internet and try again.'); setClasses([]); }
  }, []);
  useEffect(() => { if (teacher) load(); }, [teacher, load]);

  const create = async () => {
    setBusy(true); setErr(null);
    try { const c = await createClass(name); setName(''); setClasses(l => [c, ...(l ?? [])]); setOpen(c.code); }
    catch { setErr('Couldn’t create the class. Check your internet, and that your email is verified.'); }
    finally { setBusy(false); }
  };

  return (
    <Page wide>
      <TopBar />
      <header>
        <p className="outlined hidden text-sm font-bold uppercase tracking-[0.2em] text-[#f6e8c8] lg:block">For teachers</p>
        <h1 className="outlined text-3xl font-extrabold tracking-tight text-[#fffdf6] lg:mt-2 lg:text-6xl lg:tracking-tighter">Your classes<span className="hidden lg:inline" style={{ color: 'var(--accent)' }}>.</span></h1>
      </header>

      {!authConfigured || !classesSupported() ? (
        <Panel title="Not available here"><p className="mt-2 text-sm text-white/70">Classes work on the website once it’s connected to Firebase.</p></Panel>
      ) : status === 'loading' ? (
        <div className="panel h-40 animate-pulse rounded-3xl" />
      ) : !teacher ? (
        <Panel title="Sign in as a teacher">
          <p className="mt-2 text-sm leading-relaxed text-white/70">Sign in with Google or a verified email to create a class. Students don’t need an account: they join with your class code and their first name.</p>
          {user?.anonymous && <p className="mt-2 text-sm text-quest-sun">This device is signed in to a student class account. Sign out on the Profile page first.</p>}
          <Link href="/profile/" className="btn-quest btn-tang mt-4 !w-auto !px-6">Go to sign in</Link>
        </Panel>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-start lg:gap-8">
          <div className="flex flex-col gap-5">
            <Panel title="New class">
              <form onSubmit={e => { e.preventDefault(); create(); }}>
                <label className="mt-2 block text-sm font-bold">Class name
                  <input value={name} onChange={e => setName(e.target.value)} maxLength={40} placeholder="e.g. Grade 6 B" className={inputCls} />
                </label>
                <button type="submit" disabled={busy} className="btn-quest btn-tang mt-4">{busy ? 'Creating…' : 'Create class'}</button>
              </form>
              {err && <p role="alert" className="mt-3 text-sm text-red-300">{err}</p>}
            </Panel>
            {classes && classes.length > 0 && (
              <nav aria-label="Your classes" className="panel flex flex-col gap-1 rounded-3xl p-3">
                {classes.map(c => (
                  <button key={c.code} onClick={() => setOpen(c.code)} aria-current={open === c.code}
                    className={`flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-left ${open === c.code ? 'bg-white/10 ring-1 ring-white/20' : 'hover:bg-white/5'}`}>
                    <span className="truncate font-bold">{c.name}</span><span className="font-mono text-xs text-white/60">{c.code}</span>
                  </button>
                ))}
              </nav>
            )}
          </div>
          {classes === null ? <div className="panel h-60 animate-pulse rounded-3xl" />
            : open && classes.find(c => c.code === open)
              ? <Roster key={open} cls={classes.find(c => c.code === open)!} onDeleted={() => { setOpen(null); load(); }} />
              : <Panel title="No classes yet"><p className="mt-2 text-sm text-white/70">Create your first class on the left. You’ll get a 6-letter code to give your students.</p></Panel>}
        </div>
      )}
      <p className="text-center text-xs text-white/50"><Link href="/privacy/" className="underline underline-offset-2">What data Bitborne keeps</Link></p>
    </Page>
  );
}
