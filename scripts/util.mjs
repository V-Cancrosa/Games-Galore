/** Shared bits: ids, escaping and token geometry (any game system). */
export const F = "games-galore";
export const SOCKET = `module.${F}`;
/** Actor type of the gaming table (a module sub-type: works in every system). */
export const TYPE = `${F}.table`;
/** The old Fallout: Equestria table type, before the table moved into this module. */
export const OLD_TYPE = "casino";

export const esc = s => foundry.utils.escapeHTML(String(s ?? ""));
export const warn = msg => { ui.notifications.warn(msg); return null; };

/** Scene grid: { size (px), distance (units per square) }. */
export function gridOf(scene) {
  const g = scene?.grid ?? {};
  return { size: Number(g.size) || 100, distance: Number(g.distance) || 5 };
}

/** Token rectangle in px. */
export const rectOf = (doc, size) => ({
  x: Number(doc?.x) || 0, y: Number(doc?.y) || 0, w: (Number(doc?.width) || 1) * size, h: (Number(doc?.height) || 1) * size
});

/** The actor's token on the viewed scene (the controlled one when there are several); null without one. */
export function tokenOf(actor) {
  const scene = canvas?.ready ? canvas.scene : null;
  if (!scene || !actor) return null;
  const docs = actor.isToken ? [actor.token].filter(t => t?.parent?.id === scene.id) : (actor.getActiveTokens?.(true, true) ?? []);
  return docs.find(d => d.object?.controlled) ?? docs[0] ?? null;
}

/** Squares from one range to the other on one axis, as in Fallout: Equestria trading (touching — 1). */
function axisCells(a0, a1, b0, b1, size) {
  const gap = Math.max(b0 - a1, a0 - b1);
  if (gap < 0) return 0;
  return Math.round((gap / size + 1) * 100) / 100;
}

/** Squares between two rectangles: { dx, dy }. */
export function cellGap(a, b, size) {
  const s = Number(size) || 100;
  return { dx: axisCells(a.x, a.x + a.w, b.x, b.x + b.w, s), dy: axisCells(a.y, a.y + a.h, b.y, b.y + b.h, s) };
}

/** Next to each other: the tokens touch (side or corner) and stand on about the same level. */
export function isAdjacent(a, b, grid, elevation = [0, 0]) {
  const { dx, dy } = cellGap(a, b, grid.size);
  const dz = Math.abs((Number(elevation[0]) || 0) - (Number(elevation[1]) || 0));
  return dx <= 1.5 && dy <= 1.5 && dz <= (Number(grid.distance) || 5);
}
