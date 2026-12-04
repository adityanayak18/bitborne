'use client';
/** Byte's chat: a floating launcher and a bottom sheet. Mounted once in the app shell. */
import { useOverlay } from '@/lib/ui';
import { AnimatePresence, motion } from 'motion/react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { buildSnapshot, useAssistant } from '@/assistant/agent';
import { memory, remember, session } from '@/assistant/memory';
import { useHydrated } from '@/game/progressStore';
import { useVoyage } from '@/game/voyage';

/** Byte's face: a chunky little chip with eyes. */
export function ByteFace({ size = 28, blink = false }: { size?: number; blink?: boolean }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 32 32">
      <rect x="4" y="5" width="24" height="22" rx="7" fill="#0f0c0a" />
      <rect x="6" y="7" width="20" height="18" rx="5" fill="#c8ff2e" />
      <motion.g animate={blink ? { scaleY: [1, 0.1, 1] } : {}} transition={{ duration: 0.25, repeat: Infinity, repeatDelay: 3.2 }} style={{ transformOrigin: '16px 15px' }}>
        <rect x="10" y="12" width="4" height="6" rx="2" fill="#0f0c0a" />
        <rect x="18" y="12" width="4" height="6" rx="2" fill="#0f0c0a" />
      </motion.g>
      <path d="M12 21 Q16 24 20 21" stroke="#0f0c0a" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

const ASK_NAME = 'Hi! I’m Byte, your coding sidekick. I can explain coding ideas, help when you’re stuck, quiz you and plan your day. What should I call you?';
const SUGGESTIONS = ['Make me a plan', 'I have a doubt', 'Quiz me', 'How was my week?', 'I’m stuck on this task'];

/**
 * A local hello that notices where the player is, like a mentor would: a streak at risk,
 * a task half done, a long break. It also asks a new player's name, once.
 */
function greeting(): string {
  const s = buildSnapshot();
  const mem = memory();
  const name = mem.name ?? s.name;
  const hi = name ? `Hey ${name}!` : 'Hey!';
  const away = mem.lastChat ? Math.floor((Date.now() - mem.lastChat) / 86_400_000) : 0;
  if (!name && !mem.lastChat) return ASK_NAME;
  const hour = new Date().getHours();
  if (s.streak.days > 0 && !s.streak.activeToday && hour >= 17) return `${hi} Your ${s.streak.days}-day streak needs one task today to stay alive. Want a quick plan?`;
  if (away >= 3) return `${hi} Welcome back, it’s been ${away} days! No stress: one small task gets you rolling again. Want me to make a plan?`;
  if (s.streak.days >= 3) return `${hi} ${s.streak.days} days in a row: that’s a real streak. 🔥 What can I help with?`;
  if (s.track?.currentDay && s.track.currentDay.tasksDone > 0 && s.track.currentDay.tasksDone < s.track.currentDay.tasksTotal) return `${hi} You’re ${s.track.currentDay.tasksDone} of ${s.track.currentDay.tasksTotal} into today’s quest. Need a hand?`;
  return `${hi} Good to see you. Ask me a coding doubt, or tap a button below.`;
}

function Sheet() {
  const router = useRouter();
  const { items, busy, send, setOpen, clear } = useAssistant();
  const [draft, setDraft] = useState('');
  const hello = useMemo(greeting, []);
  // After the hello is chosen (render stays pure): note this visit, and wait for a name if Byte asked for one.
  useEffect(() => {
    remember({ lastChat: Date.now() });
    if (hello === ASK_NAME && !items.length) session.pending = { kind: 'name' };
  }, [hello]); // eslint-disable-line react-hooks/exhaustive-deps -- once per opening
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);
  // New reply: show it from its first line (long answers would otherwise open at their end).
  useEffect(() => {
    const lastUser = items.map(i => i.role).lastIndexOf('user');
    const reply = lastUser >= 0 ? items[lastUser + 1] : undefined;
    const log = logRef.current;
    if (!log) return;
    // Scroll only the message list. scrollIntoView would also scroll the panel around it,
    // pushing the header off the top and leaving an empty gap under the input box.
    const el = reply && !busy ? log.querySelector<HTMLElement>(`[data-msg="${reply.id}"]`) : null;
    const top = el ? el.getBoundingClientRect().top - log.getBoundingClientRect().top + log.scrollTop - 12 : log.scrollHeight;
    log.scrollTo({ top, behavior: el ? 'smooth' : 'auto' });
  }, [items, busy]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setOpen]);

  const submit = (text: string) => { setDraft(''); send(text, path => router.push(path)); };
  // Quick replies: the starter buttons before the first message, then whatever Byte's latest answer offers.
  const last = items[items.length - 1];
  const chips = items.length === 0 ? (hello === ASK_NAME ? [] : SUGGESTIONS) : last?.role === 'byte' ? last.chips ?? [] : [];

  return (
    <motion.div className="fixed inset-0 z-[70] flex items-end justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <button aria-label="Close chat" tabIndex={-1} onClick={() => setOpen(false)} className="absolute inset-0 cursor-default bg-black/60" />
      <motion.section
        role="dialog" aria-modal="true" aria-label="Chat with Byte"
        initial={{ y: 60, scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 60, opacity: 0 }} transition={{ type: 'spring', stiffness: 340, damping: 30 }}
        className="panel pop-lime relative flex h-[min(78dvh,640px)] w-full max-w-md flex-col overflow-hidden rounded-3xl"
      >
        <header className="flex items-center gap-3 border-b-2 border-white/10 px-4 py-3">
          <ByteFace size={36} blink />
          <div className="flex-1">
            <h2 className="text-lg font-extrabold leading-none">Byte</h2>
            <p className="mt-0.5 text-xs text-white/50">Your coding sidekick</p>
          </div>
          {items.length > 0 && <button onClick={clear} className="text-xs text-white/50 underline-offset-4 hover:underline">New chat</button>}
          <button onClick={() => setOpen(false)} aria-label="Close chat" className="grid h-9 w-9 place-items-center rounded-full bg-white/5 ring-1 ring-white/10 hover:bg-white/10">✕</button>
        </header>

        <div ref={logRef} role="log" aria-live="polite" aria-label="Messages" className="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-4 py-4">
          <p className="max-w-[85%] rounded-2xl rounded-bl-md bg-ink-2 px-3.5 py-2.5 text-sm leading-relaxed">{hello}</p>

          {items.map(m => m.role === 'action' ? (
            <motion.p key={m.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="mx-auto w-fit rounded-full bg-quest-lime/15 px-3 py-1 text-center text-xs font-bold text-quest-lime ring-1 ring-quest-lime/40">
              <span aria-hidden>✓ </span>{m.text}
            </motion.p>
          ) : (
            <motion.p
              key={m.id} data-msg={m.id} role={m.role === 'error' ? 'alert' : undefined} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className={`${m.text.includes('```') ? 'max-w-full' : 'max-w-[85%]'} scroll-mt-3 whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed
                ${m.role === 'user' ? 'ml-auto rounded-br-md bg-[var(--accent)] font-medium text-[var(--accent-ink)]' : m.role === 'error' ? 'rounded-bl-md bg-quest-ember/15 text-red-200 ring-1 ring-quest-ember/40' : 'rounded-bl-md bg-ink-2'}`}
            >
              <span className="sr-only">{m.role === 'user' ? 'You: ' : m.role === 'error' ? 'Problem: ' : 'Byte: '}</span>
              {m.text.split('```').map((part, i) => i % 2
                ? <code key={i} className="my-1.5 block overflow-x-auto whitespace-pre rounded-lg bg-black/40 px-3 py-2 font-mono text-[12.5px] leading-snug text-[#fbe9c6]">{part.replace(/^(python|py|javascript|js|java|cpp|c\+\+|c|html|css|text|plaintext|bash|sh|json)?\n|\n$/gi, '')}</code>
                : <span key={i}>{part.replace(/^\n|\n$/g, '')}</span>)}
            </motion.p>
          ))}

          {busy && (
            <p aria-label="Byte is typing" className="flex w-fit gap-1 rounded-2xl rounded-bl-md bg-ink-2 px-4 py-3.5">
              {[0, 1, 2].map(i => <motion.span key={i} className="h-2 w-2 rounded-full bg-quest-lime" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.12 }} />)}
            </p>
          )}
        </div>

        {!busy && chips.length > 0 && (
          <div aria-label="Quick replies" className="flex gap-2 overflow-x-auto px-4 pb-2">
            {chips.map(s => <button key={s} onClick={() => submit(s)} className="shrink-0 rounded-full bg-white/5 px-3 py-1.5 text-xs font-bold ring-1 ring-white/15 hover:bg-white/10">{s}</button>)}
          </div>
        )}

        <form onSubmit={e => { e.preventDefault(); submit(draft); }} className="flex gap-2 border-t-2 border-white/10 p-3">
          <input
            ref={inputRef} value={draft} onChange={e => setDraft(e.target.value)} maxLength={2000}
            aria-label="Message Byte" placeholder="Ask Byte anything…"
            className="min-w-0 flex-1 rounded-2xl bg-black/50 px-4 py-3 text-sm outline-none ring-1 ring-white/15 placeholder:text-white/40 focus:ring-2 focus:ring-quest-tang disabled:opacity-50"
          />
          <button type="submit" disabled={busy || !draft.trim()} aria-label="Send" className="btn-quest !w-auto !px-4">➤</button>
        </form>
      </motion.section>
    </motion.div>
  );
}

/** The floating launcher plus the sheet. `lifted` raises the button above the tab bar. */
/** `high` lifts it above the quest scroll on the village screen (phones). */
export default function Assistant({ lifted, high = false }: { lifted: boolean; high?: boolean }) {
  const hydrated = useHydrated();
  const open = useAssistant(s => s.open);
  const setOpen = useAssistant(s => s.setOpen);
  // During a voyage the screen belongs to the boat controls and questions.
  const voyaging = useVoyage(s => s.phase !== 'idle');
  const overlay = useOverlay(s => s.open > 0);
  if (!hydrated) return null;
  return (
    <>
      {!open && !voyaging && !overlay && (
        <motion.button
          onClick={() => setOpen(true)} aria-label="Chat with Byte, your helper"
          initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} whileTap={{ scale: 0.9 }} transition={{ type: 'spring', stiffness: 300, damping: 16, delay: 0.4 }}
          className={`fixed right-4 z-40 ${lifted ? 'max-sm:hidden' : ''} grid h-14 w-14 place-items-center rounded-2xl border-2 border-black bg-quest-sun shadow-[4px_5px_0_0_#000] outline-none focus-visible:ring-4 focus-visible:ring-white ${high ? 'bottom-[18rem] sm:bottom-[12.5rem] lg:bottom-32' : lifted ? 'bottom-32' : 'bottom-5'}`}
        >
          <ByteFace size={34} blink />
        </motion.button>
      )}
      <AnimatePresence>{open && <Sheet />}</AnimatePresence>
    </>
  );
}
