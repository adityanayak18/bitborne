'use client';
/**
 * The trading post: spend coins on a character, a hat, a boat sail or a pet. Everything shows up
 * on the hero and the boat in the 3D world straight away. Some characters can't be bought: they
 * are rewards for beating a boss or finishing whole tracks.
 */
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import CharacterIcon from '@/components/CharacterIcon';
import { Coin } from '@/components/icons';
import { useProgress } from '@/game/progressStore';
import { coinBalance, hasOwnHead, ownsItem, resolveWearing, REWARD_TEXT, SHOP, type ShopItem, type Slot } from '@/game/shop';
import { haptic } from '@/lib/haptics';
import { overlayClosed, overlayOpened } from '@/lib/ui';

const TABS: { slot: Slot; label: string }[] = [
  { slot: 'character', label: 'Heroes' },
  { slot: 'hat', label: 'Hats' },
  { slot: 'sail', label: 'Sails' },
  { slot: 'pet', label: 'Pets' },
];

/** A small drawing of the item, so kids can see what they are buying. */
function Preview({ item }: { item: ShopItem }) {
  const c = item.color;
  if (item.slot === 'character') {
    return <span className="grid h-14 w-16 shrink-0 place-items-center rounded-xl border-2 border-[#3b2614]/40 bg-[#fff6e0]"><CharacterIcon id={item.id} size={46} accent="var(--accent)" /></span>;
  }
  const shapes: Record<string, React.ReactNode> = {
    'hat-explorer': <><rect x="6" y="15" width="28" height="4" rx="2" fill={c} /><rect x="13" y="7" width="14" height="9" rx="3" fill={c} /></>,
    'hat-straw': <><ellipse cx="20" cy="18" rx="17" ry="4" fill={c} /><rect x="13" y="9" width="14" height="9" rx="3" fill={c} /><rect x="13" y="14" width="14" height="3" fill="#b0442c" /></>,
    'hat-cap': <><path d="M8 20a12 11 0 0 1 24 0Z" fill={c} /><rect x="26" y="18" width="12" height="3" rx="1.5" fill={c} /></>,
    'hat-pirate': <><path d="M3 19 20 8l17 11-17 3Z" fill={c} /><circle cx="20" cy="15" r="2.4" fill="#f4efe4" /></>,
    'hat-wizard': <><ellipse cx="20" cy="22" rx="15" ry="3" fill={c} /><path d="M12 21 21 2l7 19Z" fill={c} /><path d="m23 12 1 2 2 .4-1.6 1.3.4 2-1.8-1-1.8 1 .4-2L20 14.4l2-.4Z" fill="#ffe27a" /></>,
    'hat-crown': <><path d="M8 22V10l6 5 6-8 6 8 6-5v12Z" fill={c} /><circle cx="20" cy="17" r="2" fill="#d9452e" /></>,
    'pet-none': <circle cx="20" cy="14" r="8" fill="none" stroke="#8a7a66" strokeWidth="2.5" strokeDasharray="3 3" />,
  };
  const sail = <><path d="M20 3v18" stroke="#5a3a1e" strokeWidth="2" /><path d="M21 4c8 4 11 10 11 15H21Z" fill={c} /><path d="M5 22h30l-4 5H9Z" fill="#8a5a2c" /></>;
  const bird = <><ellipse cx="18" cy="16" rx="8" ry="7" fill={c} /><circle cx="25" cy="10" r="5" fill={c} /><path d="m29 10 5 1.5-5 1.5Z" fill="#f2b33a" /><circle cx="26" cy="9" r="1.2" fill="#140b05" /><path d="M10 18 3 24l9-3Z" fill={c} /></>;
  const shape = shapes[item.id] ?? (item.slot === 'sail' ? sail : bird);
  return (
    <svg viewBox="0 0 40 28" aria-hidden className="h-12 w-16 shrink-0 rounded-xl border-2 border-[#3b2614]/40 bg-[#fff6e0] p-1">
      {shape}
    </svg>
  );
}

export default function Shop({ onClose }: { onClose: () => void }) {
  const gold = useProgress(s => s.gold);
  const owned = useProgress(s => s.shop) ?? [];
  const rawWear = useProgress(s => s.wearing);
  const buy = useProgress(s => s.buy);
  const wear = useProgress(s => s.wear);
  const coins = coinBalance(gold, owned);
  const wearing = useMemo(() => resolveWearing(rawWear, owned), [rawWear, owned]);
  const [tab, setTab] = useState<Slot>('character');
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => { overlayOpened(); return overlayClosed; }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);

  const act = (it: ShopItem) => {
    if (ownsItem(owned, it.id)) { wear(it.id); haptic('tap'); setNote(null); return; }
    if (buy(it.id)) { haptic('success'); setNote(`You got the ${it.name}!`); }
    else { haptic('warning'); setNote(`You need ${it.price - coins} more coins. Finish tasks and beat pirates to earn them.`); }
  };

  return (
    <motion.section role="dialog" aria-label="Trading post" initial={{ opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30, scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      className="parchment pointer-events-auto relative flex max-h-[min(34rem,100%)] w-full max-w-md flex-col p-5 pt-6 lg:p-7">
      <button onClick={onClose} aria-label="Close" className="font-game absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full border-2 border-[#3b2614] bg-[#e5c992] text-[#3b2614] hover:brightness-105">✕</button>
      <span className="sticker self-start">Trading post</span>
      <div className="mt-2 flex items-center justify-between gap-3 pr-8">
        <h2 className="text-3xl">Shop</h2>
        <p className="flex items-center gap-1.5 rounded-full border-2 border-[#3b2614]/40 bg-white/50 px-3 py-1 font-game text-lg" aria-label={`${coins} coins`}>
          <Coin size={22} /> {coins}
        </p>
      </div>
      <p className="ink-soft text-sm">Earn coins by finishing tasks (bosses give more) and beating pirates.</p>

      <div role="tablist" className="mt-3 grid grid-cols-4 gap-1 rounded-2xl border-2 border-[#3b2614]/30 bg-black/5 p-1">
        {TABS.map(t => (
          <button key={t.slot} role="tab" aria-selected={tab === t.slot} onClick={() => setTab(t.slot)}
            className={`rounded-xl py-1.5 font-game text-sm ${tab === t.slot ? 'bg-[#3b2614] text-[#fff3dc]' : 'text-[#3b2614]/70 hover:bg-black/5'}`}>{t.label}</button>
        ))}
      </div>

      <AnimatePresence>
        {note && (
          <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status"
            className="mt-3 rounded-xl border-2 border-[#3b2614]/30 bg-white/50 px-3 py-2 text-sm font-semibold">{note}</motion.p>
        )}
      </AnimatePresence>

      {tab === 'hat' && hasOwnHead(wearing.character) && (
        <p className="ink-soft mt-2 text-xs">Your hero has their own headwear. Hats show on the Explorer and on heroes without one.</p>
      )}
      <ul className="mt-3 grid min-h-0 gap-2 overflow-y-auto pr-1">
        {SHOP.filter(i => i.slot === tab).map(it => {
          const mine = ownsItem(owned, it.id), on = wearing[it.slot] === it.id, afford = coins >= it.price;
          return (
            <li key={it.id} className={`flex items-center gap-3 rounded-xl border px-3 py-2 ${on ? 'border-[#3b2614] bg-white/60' : 'border-[#3b2614]/25 bg-white/35'}`}>
              <Preview item={it} />
              <div className="min-w-0 flex-1">
                <p className="font-game text-base leading-tight">{it.name}</p>
                <p className="ink-soft text-xs">{it.blurb}</p>
                {it.power && <p className="mt-0.5 text-xs font-bold text-[#7a3d10]">Power: {it.power}</p>}
                {it.reward && !mine && <p className="mt-0.5 text-xs font-bold text-[#3b2614]">Earn it: {REWARD_TEXT[it.reward]}</p>}
              </div>
              {on ? (
                <span className="shrink-0 rounded-full bg-[#3b2614] px-3 py-1.5 font-game text-xs text-[#fff3dc]">{it.slot === 'character' ? 'Playing' : 'Wearing'}</span>
              ) : mine ? (
                <button onClick={() => act(it)} className="btn-quest btn-ghost !w-auto shrink-0 !px-3 !py-1.5 !text-sm">{it.slot === 'character' ? 'Play' : 'Wear'}</button>
              ) : it.reward ? (
                <span className="shrink-0 rounded-full border-2 border-dashed border-[#3b2614]/50 px-3 py-1.5 font-game text-xs text-[#3b2614]/80">Locked</span>
              ) : (
                <button onClick={() => act(it)} aria-label={`Buy ${it.name} for ${it.price} coins`}
                  className={`btn-quest btn-tang !w-auto shrink-0 !px-3 !py-1.5 !text-sm ${afford ? '' : 'opacity-60'}`}>
                  <Coin size={18} /> {it.price}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </motion.section>
  );
}
