/**
 * What players bet with. "auto": the system's own money where we know it — Fallout: Equestria caps, D&D 5e gold —
 * and casino chips everywhere else. "chips": always casino chips (kept on the character by this module; the GM
 * hands them out at the table's cashier). "custom": a number field of the character chosen by the GM
 * (e.g. system.currency.gp) with its own name.
 */
import { F } from "./util.mjs";
import { t, tn, N_ } from "./i18n.mjs";

const CHIPS = `flags.${F}.chips`;

/** Known systems: field and plural forms of the unit. */
export const KNOWN = {
  "foe-rpg": { path: "system.caps", one: N_("{n} cap"), many: N_("{n} caps") },
  dnd5e: { path: "system.currency.gp", one: N_("{n} gp"), many: N_("{n} gp") }
};

const setting = key => { try { return game.settings.get(F, key); } catch { return undefined; } };

/** Current currency: { path, chips, text(n) }. */
export function currency() {
  const mode = setting("currency") ?? "auto";
  if (mode === "custom") {
    const path = String(setting("currencyPath") ?? "").trim();
    const name = String(setting("currencyName") ?? "").trim();
    if (path) return { path, chips: false, text: n => (name ? `${n} ${name}` : String(n)) };
  }
  const known = mode === "auto" ? KNOWN[game.system?.id] : null;
  if (known) return { path: known.path, chips: false, text: n => tn(n, known.one, known.many) };
  return { path: CHIPS, chips: true, text: n => tn(n, "{n} chip", "{n} chips") };
}

/** Money of a character (never below 0). */
export const capsOf = actor => Math.max(0, Number(foundry.utils.getProperty(actor ?? {}, currency().path)) || 0);
/** "25 caps", "25 gp", "25 chips". */
export const capsText = n => currency().text(Number(n) || 0);
/** Update data that sets a character's money. */
export const capsUpdate = n => ({ [currency().path]: Math.max(0, Math.round(Number(n) || 0)) });

/** Whether the setting points at something that can hold money (for the settings warning). */
export const unitHint = () => (currency().chips ? t("Casino chips — the GM hands them out at the table's cashier.") : "");
