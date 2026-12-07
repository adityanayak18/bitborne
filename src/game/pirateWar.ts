/**
 * Pirate wars. The coves are rivals: a pirate ship that sails into another cove's waters
 * (chasing the player, or out raiding) is an intruder, and that cove's own ship comes out to
 * fight it. The two circle each other trading broadsides until one is beaten and limps home.
 *
 * The home side knows its waters and aims better, so leading a pirate who is chasing you into
 * a rival cove's waters usually ends with your chaser sent packing.
 *
 * Pure and dependency-free so `npm test` can run it under plain Node.
 */

/** A cove's waters reach this far from its centre. */
export const TURF = 200;
/** Hits a galleon takes before it gives up the fight. */
export const WAR_HP = 4;
/** Broadsides are fired within this distance. */
export const WAR_RANGE = 80;
/** Seconds before a fight nobody is winning is called off. */
export const WAR_MAX = 40;

/** Chance that a broadside hits. */
export const hitChance = (defending: boolean) => (defending ? 0.62 : 0.42);

/** Seconds to reload the guns, from a random number 0..1. */
export const reloadTime = (r: number) => 1.7 + r * 0.9;

/**
 * Whose waters a ship from cove `own` is in at (x, z): the nearest other cove within `turf`,
 * or -1 on the open sea (or in its own waters).
 */
export function turfOf(x: number, z: number, own: number, coves: readonly { x: number; z: number }[], turf = TURF): number {
  let best = -1, near = turf;
  coves.forEach((c, j) => {
    if (j === own) return;
    const d = Math.hypot(x - c.x, z - c.z);
    if (d < near) { near = d; best = j; }
  });
  return best;
}

/**
 * How fast a pirate ship chasing you sails. Close behind it is slower than your ship, so you
 * can always get away; fallen far behind it crowds on sail to keep you in sight, so a chase
 * lasts long enough to lead it somewhere (into a rival cove's waters, say).
 */
export const chaseSpeed = (gap: number, near = 33, far = 41) => (gap > 110 ? far : near);
