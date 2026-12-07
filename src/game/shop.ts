/**
 * The trading post: things to spend coins on.
 *
 * Coins are earned by finishing tasks (more for bosses and cleared days) and by beating
 * pirates. What the player has bought is a set that only grows (it merges by union across
 * devices), and the coins they can spend are worked out from it:
 *
 *     coins = gold earned − price of everything bought
 *
 * so a purchase can never be "undone" or paid twice when two devices sync.
 *
 * Pure and dependency-free so `npm test` can run it under plain Node.
 */

export type Slot = 'character' | 'hat' | 'sail' | 'pet';

/** How a character is built in 3D (src/components/three/Adventure.tsx draws it). */
export interface Look {
  skin: string;
  /** Shirt colour; null means the player's accent colour. */
  shirt: string | null;
  pants: string;
  /** Headwear that comes with the character (then the hat slot isn't shown). */
  head?: 'crown' | 'tiara' | 'horns' | 'helmet' | 'hood' | 'tricorn' | 'wizard' | 'antenna' | 'bubble' | 'dragon';
  headColor?: string;
  cape?: string;
  /** A long robe or gown instead of trousers. */
  dress?: string;
  tail?: string;
  beard?: string;
  feather?: string;
  prop?: 'sword' | 'staff';
  boxHead?: boolean;
  /** Hair colour (default a warm brown). */
  hair?: string;
  /** Bigger and bulkier (the beast). */
  big?: boolean;
}

/** How a reward character is earned. */
export type Reward = 'boss' | 'track' | 'track-intermediate' | 'track-advanced';
export const REWARD_TEXT: Record<Reward, string> = {
  boss: 'Defeat your first boss',
  track: 'Finish a whole track',
  'track-intermediate': 'Finish an Intermediate track',
  'track-advanced': 'Finish an Advanced or Master track',
};

export interface ShopItem {
  id: string;
  slot: Slot;
  name: string;
  price: number;
  /** Main colour, used by the 3D model and the shop's preview swatch. */
  color: string;
  blurb: string;
  /** Characters only. */
  look?: Look;
  /** Can't be bought: earned by playing. */
  reward?: Reward;
  /** Characters only: a special power, shown in the shop. */
  power?: string;
}

export const SHOP: ShopItem[] = [
  // Characters
  { id: 'char-explorer', slot: 'character', name: 'Explorer', price: 0, color: '#c0392b', blurb: 'Ready for anything. Wears any hat.',
    look: { skin: '#f1c49a', shirt: null, pants: '#3a2a1e' } },
  { id: 'char-robot', slot: 'character', name: 'Robot', price: 250, color: '#9aa7b4', blurb: 'Beep boop. Runs on Python.',
    look: { skin: '#b8c4cf', shirt: '#8a97a4', pants: '#5d6873', boxHead: true, head: 'antenna', headColor: '#ff5a3c' } },
  { id: 'char-ninja', slot: 'character', name: 'Code ninja', price: 300, color: '#2a2a33', blurb: 'Silent, fast, never misses a bracket.',
    look: { skin: '#f1c49a', shirt: '#23232b', pants: '#23232b', head: 'hood', headColor: '#23232b', cape: '#c0392b' } },
  { id: 'char-astronaut', slot: 'character', name: 'Astronaut', price: 350, color: '#eef2f6', blurb: 'Codes in zero gravity.',
    look: { skin: '#f1c49a', shirt: '#eef2f6', pants: '#d5dce3', head: 'bubble', headColor: '#bfe6ff' } },
  { id: 'char-king', slot: 'character', name: 'King', price: 450, color: '#7b2d8b', blurb: 'Rules the archipelago, one quest at a time.',
    look: { skin: '#f1c49a', shirt: '#7b2d8b', pants: '#3a2140', head: 'crown', headColor: '#f2c230', cape: '#c0392b', beard: '#f4efe4', hair: '#e8e2d6' } },
  { id: 'char-queen', slot: 'character', name: 'Queen', price: 450, color: '#d94f8a', blurb: 'Wise, fair and very good at loops.',
    look: { skin: '#e0ac7e', shirt: '#d94f8a', pants: '#d94f8a', dress: '#b8336e', head: 'tiara', headColor: '#f2c230', cape: '#7b2d8b', hair: '#2e1a10' } },
  { id: 'char-hunter', slot: 'character', name: 'Pirate hunter', price: 600, color: '#1f3a5f', blurb: 'The most famous hero on the seas.',
    power: 'Pirates are scared of you: they sail away instead of chasing you.',
    look: { skin: '#d9a47a', shirt: '#1f3a5f', pants: '#2b2420', head: 'tricorn', headColor: '#1d1a18', feather: '#d9452e', cape: '#16283f', prop: 'sword' } },
  { id: 'char-beast', slot: 'character', name: 'Beast', price: 0, reward: 'boss', color: '#7a4b2a', blurb: 'Big, furry and fierce. Earned in battle.',
    look: { skin: '#7a4b2a', shirt: '#6a3f22', pants: '#5a351c', head: 'horns', headColor: '#efe3c8', tail: '#5a351c', big: true } },
  { id: 'char-knight', slot: 'character', name: 'Knight', price: 0, reward: 'track', color: '#a9b3bd', blurb: 'Shining armour for finishing what you start.',
    look: { skin: '#f1c49a', shirt: '#a9b3bd', pants: '#7d8790', head: 'helmet', headColor: '#c3ccd5', feather: '#d9452e', prop: 'sword' } },
  { id: 'char-wizard', slot: 'character', name: 'Wizard', price: 0, reward: 'track-intermediate', color: '#3f4fb3', blurb: 'Turns ideas into code like magic.',
    look: { skin: '#f1c49a', shirt: '#3f4fb3', pants: '#3f4fb3', dress: '#33409a', head: 'wizard', headColor: '#2d3a8c', beard: '#f4efe4', hair: '#e8e2d6', prop: 'staff' } },
  { id: 'char-dragon', slot: 'character', name: 'Dragon rider', price: 0, reward: 'track-advanced', color: '#2f8f4e', blurb: 'Only the best coders ride dragons.',
    look: { skin: '#f1c49a', shirt: '#2f8f4e', pants: '#1f5f34', head: 'dragon', headColor: '#2f8f4e', cape: '#c0392b', tail: '#2f8f4e' } },

  { id: 'hat-explorer', slot: 'hat', name: 'Explorer hat', price: 0, color: '#c0392b', blurb: 'Where every adventure starts.' },
  { id: 'hat-straw', slot: 'hat', name: 'Straw hat', price: 40, color: '#e7c56a', blurb: 'Cool on a sunny island.' },
  { id: 'hat-cap', slot: 'hat', name: 'Coder cap', price: 60, color: '#2f9e6b', blurb: 'Worn backwards, obviously.' },
  { id: 'hat-pirate', slot: 'hat', name: 'Pirate hat', price: 120, color: '#1d1a18', blurb: 'Taken from a pirate you beat.' },
  { id: 'hat-wizard', slot: 'hat', name: 'Wizard hat', price: 180, color: '#7b4bb3', blurb: 'For people who write spells in Python.' },
  { id: 'hat-crown', slot: 'hat', name: 'Gold crown', price: 300, color: '#f2c230', blurb: 'Ruler of the archipelago.' },

  { id: 'sail-cream', slot: 'sail', name: 'Canvas sail', price: 0, color: '#fff3dc', blurb: 'Plain and trusty.' },
  { id: 'sail-red', slot: 'sail', name: 'Red sail', price: 50, color: '#d9452e', blurb: 'Seen from three islands away.' },
  { id: 'sail-green', slot: 'sail', name: 'Leaf sail', price: 70, color: '#58b84a', blurb: 'Matches the forests.' },
  { id: 'sail-black', slot: 'sail', name: 'Pirate sail', price: 150, color: '#24201d', blurb: 'Pirates think you are one of them.' },
  { id: 'sail-gold', slot: 'sail', name: 'Gold sail', price: 250, color: '#f2c230', blurb: 'Shiny. Very shiny.' },

  { id: 'pet-none', slot: 'pet', name: 'No pet', price: 0, color: '#8a7a66', blurb: 'Travelling light.' },
  { id: 'pet-parrot', slot: 'pet', name: 'Parrot', price: 90, color: '#3fbf5f', blurb: 'Sits on your shoulder and squawks.' },
  { id: 'pet-bluebird', slot: 'pet', name: 'Songbird', price: 90, color: '#f08a3a', blurb: 'Hums while you code.' },
];

export const FREE: Record<Slot, string> = { character: 'char-explorer', hat: 'hat-explorer', sail: 'sail-cream', pet: 'pet-none' };
export type Wearing = Record<Slot, string>;

export const shopItem = (id: string | undefined): ShopItem | undefined => SHOP.find(i => i.id === id);

/** Coins the player can still spend. */
export function coinBalance(gold: number, owned: readonly string[]): number {
  const spent = owned.reduce((n, id) => n + (shopItem(id)?.price ?? 0), 0);
  return Math.max(0, Math.round(gold - spent));
}

/**
 * What pirates take when they catch you: a fifth of the coins you have, at least 5 (or all you
 * have, if that's less) and never more than 100, so a capture always stings but never wipes out
 * a long-saved fortune.
 */
export function pirateLoot(coins: number): number {
  const have = Math.max(0, Math.floor(coins));
  return Math.min(have, 100, Math.max(5, Math.round(have * 0.2)));
}

/** Free items count as owned; reward characters only once they are earned (they are added to `owned` then). */
export const ownsItem = (owned: readonly string[], id: string) => {
  const it = shopItem(id);
  return !!it && ((it.price === 0 && !it.reward) || owned.includes(id));
};

/** The reward characters a player has earned, from their progress. */
export function earnedRewards(p: { bossesDefeated: number; finishedLevels: readonly string[] }): string[] {
  const done = new Set(p.finishedLevels);
  const has: Record<Reward, boolean> = {
    boss: p.bossesDefeated > 0,
    track: done.size > 0,
    'track-intermediate': done.has('intermediate'),
    'track-advanced': done.has('advanced') || done.has('master'),
  };
  return SHOP.filter(i => i.reward && has[i.reward]).map(i => i.id);
}

/** Does this character come with its own headwear (so the hat slot isn't drawn)? */
export const hasOwnHead = (id: string) => !!shopItem(id)?.look?.head;

/** What the player is wearing, falling back to the free item for any slot that isn't valid. */
export function resolveWearing(w: Partial<Wearing> | undefined, owned: readonly string[]): Wearing {
  const pick = (slot: Slot) => {
    const id = w?.[slot];
    const it = shopItem(id);
    return it && it.slot === slot && ownsItem(owned, it.id) ? it.id : FREE[slot];
  };
  return { character: pick('character'), hat: pick('hat'), sail: pick('sail'), pet: pick('pet') };
}

/** Coins for finishing a task: a little for each, more for a boss, a bonus for clearing the day. */
export const taskCoins = (kind: string, dayCleared: boolean) => (kind === 'boss' ? 25 : 5) + (dayCleared ? 10 : 0);
