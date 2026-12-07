export const TOTAL_BEADS = 33;

/** Midpoint slots between beads 11↔12 and 22↔23 so divider ornaments never cover beads. */
export const MISBAHA_SEPARATOR_SLOTS = [10.5, 21.5] as const;

export function getRingPoint(slot: number, total: number, center: number, radius: number) {
  const angle = (slot / total) * 2 * Math.PI - Math.PI / 2;
  return {
    x: center + radius * Math.cos(angle),
    y: center + radius * Math.sin(angle),
  };
}

/** Returns how many beads are active in the current 33-count loop. */
export function getActiveBeadCount(count: number): number {
  if (!Number.isSafeInteger(count) || count <= 0) return 0;
  return ((count - 1) % TOTAL_BEADS) + 1;
}

/** The boundary tap still belongs to the cycle it completes. */
export function getBeadCycle(count: number): number {
  return Number.isSafeInteger(count) && count > 0 ? Math.ceil(count / TOTAL_BEADS) : 1;
}
