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

export type Slot = 'hat' | 'sail' | 'pet';

export interface ShopItem {
  id: string;
  slot: Slot;
  name: string;
  price: number;
  /** Main colour, used by the 3D model and the shop's preview swatch. */
  color: string;
  blurb: string;
}

export const SHOP: ShopItem[] = [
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

export const FREE: Record<Slot, string> = { hat: 'hat-explorer', sail: 'sail-cream', pet: 'pet-none' };
export type Wearing = Record<Slot, string>;

export const shopItem = (id: string | undefined): ShopItem | undefined => SHOP.find(i => i.id === id);

/** Coins the player can still spend. */
export function coinBalance(gold: number, owned: readonly string[]): number {
  const spent = owned.reduce((n, id) => n + (shopItem(id)?.price ?? 0), 0);
  return Math.max(0, Math.round(gold - spent));
}

/** Free items count as owned. */
export const ownsItem = (owned: readonly string[], id: string) => (shopItem(id)?.price ?? 1) === 0 || owned.includes(id);

/** What the player is wearing, falling back to the free item for any slot that isn't valid. */
export function resolveWearing(w: Partial<Wearing> | undefined, owned: readonly string[]): Wearing {
  const pick = (slot: Slot) => {
    const id = w?.[slot];
    const it = shopItem(id);
    return it && it.slot === slot && ownsItem(owned, it.id) ? it.id : FREE[slot];
  };
  return { hat: pick('hat'), sail: pick('sail'), pet: pick('pet') };
}

/** Coins for finishing a task: a little for each, more for a boss, a bonus for clearing the day. */
export const taskCoins = (kind: string, dayCleared: boolean) => (kind === 'boss' ? 25 : 5) + (dayCleared ? 10 : 0);
