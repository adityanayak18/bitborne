'use client';
/** "School class" card: a student joins with a code from their teacher and their first name. */
import Link from 'next/link';
import { useState } from 'react';
import { classesSupported, cleanName, joinClass, leaveClass, normalizeCode, useMyClass } from '@/game/classes';
import { authConfigured, authErrorMessage } from '@/lib/auth';

const inputCls = 'mt-1 w-full rounded-xl bg-black/40 px-3 py-2.5 text-white ring-1 ring-white/15 outline-none focus:ring-2 focus:ring-[var(--accent)]';

export default function ClassCard({ id }: { id?: string }) {
  const { code: joined, className, studentName } = useMyClass();
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const run = async (action: () => Promise<void>, done: string) => {
    setBusy(true); setMsg(null);
    try { await action(); setMsg({ ok: true, text: done }); }
    catch (e) { setMsg({ ok: false, text: e instanceof Error && !(e as { code?: string }).code ? e.message : authErrorMessage(e) }); }
    finally { setBusy(false); }
  };
  const note = msg && <p role={msg.ok ? 'status' : 'alert'} className={`mt-3 text-sm ${msg.ok ? 'text-quest-lime' : 'text-red-300'}`}>{msg.text}</p>;

  return (
    <section id={id} className="panel rounded-3xl p-5 lg:rounded-[2rem] lg:p-8">
      <h2 className="text-lg font-extrabold lg:text-xl">School class</h2>
      {!authConfigured || !classesSupported() ? (
        <p className="mt-2 text-sm text-white/60">Classes work on the website once it’s connected to Firebase.</p>
      ) : joined ? (
        <>
          <p className="mt-2 text-sm leading-relaxed text-white/80">You’re in <strong className="text-white">{className}</strong> as <strong className="text-white">{studentName}</strong>. Your teacher can see your level, streak and the tasks you finish.</p>
          <button disabled={busy} onClick={() => run(leaveClass, 'You left the class.')} className="btn-quest btn-ghost mt-4">Leave class</button>
          {note}
        </>
      ) : (
        <>
          <p className="mt-1 text-sm text-white/60">Got a code from your teacher? Join their class here. No email needed.</p>
          <form onSubmit={e => { e.preventDefault(); run(() => joinClass(code, name), 'You joined the class. Have fun!'); }}>
            <label className="mt-3 block text-sm font-bold">Class code
              <input value={code} onChange={e => setCode(normalizeCode(e.target.value))} required placeholder="e.g. K7RB2Q" autoCapitalize="characters" autoComplete="off" spellCheck={false}
                className={`${inputCls} font-mono uppercase tracking-[0.3em]`} />
            </label>
            <label className="mt-3 block text-sm font-bold">Your first name
              <input value={name} onChange={e => setName(cleanName(e.target.value))} required maxLength={20} autoComplete="off" className={inputCls} />
            </label>
            <button type="submit" disabled={busy || code.length !== 6 || !name} className="btn-quest btn-tang mt-4">{busy ? 'Joining…' : 'Join class'}</button>
          </form>
          {note}
          <p className="mt-3 text-xs leading-relaxed text-white/50">We keep only your first name and your game progress, and share a summary with your teacher. <Link href="/privacy/" className="underline underline-offset-2">Privacy</Link></p>
        </>
      )}
      <p className="mt-4 border-t-2 border-white/10 pt-3 text-sm text-white/60">Teaching a class? <Link href="/teacher/" className="font-bold text-[var(--accent)] underline-offset-4 hover:underline">Open the teacher dashboard</Link></p>
    </section>
  );
}
