/**
 * Languages: English in the code, Polish from scripts/lang-pl.mjs. t("Sit down") gives the Polish text when the
 * player plays in Polish (no entry — English stays). A key with a context, e.g. "bj|Hit", shows in English without the
 * prefix ("Hit") and has its own Polish translation ("Dobierz").
 *
 * The language is Foundry's (Settings → General → Language); in Fallout: Equestria also the system's own language
 * option. Plural forms: tn(n, "{n} chip", "{n} chips"); in Polish three forms under "{n} chip|{n} chips".
 */
import PL from "./lang-pl.mjs";

let cached = null;

/** The player's language: "en" or "pl". */
export function lang() {
  if (cached) return cached;
  let pick = "auto";
  try { if (game.system?.id === "foe-rpg") pick = game.settings.get("foe-rpg", "language") ?? "auto"; } catch { /* not registered */ }
  const core = String(globalThis.game?.i18n?.lang ?? "en").toLowerCase();
  const out = pick === "en" || pick === "pl" ? pick : core.startsWith("pl") ? "pl" : "en";
  if (globalThis.game?.ready) cached = out;
  return out;
}
export const isPL = () => lang() === "pl";

const CTX = /^[a-z][\w-]*\|/;
const fill = (s, data) => (data ? s.replace(/\{(\w+)\}/g, (m, k) => (data[k] === undefined || data[k] === null ? m : String(data[k]))) : s);

/** Text in the player's language; {name} — values from `data`. */
export function t(text, data) {
  const key = String(text ?? "");
  let s = isPL() ? PL[key] : undefined;
  if (typeof s !== "string") s = key.replace(CTX, "");
  return fill(s, data);
}

/** Polish plural form index: 1 → 0, 2–4 → 1, 5+ → 2. */
export function plIndex(n) {
  const a = Math.abs(Math.trunc(Number(n) || 0)), d = a % 10, h = a % 100;
  if (a === 1) return 0;
  if (d >= 2 && d <= 4 && (h < 12 || h > 14)) return 1;
  return 2;
}

/** Plural: tn(n, "{n} chip", "{n} chips"). */
export function tn(n, one, many, data = {}) {
  const d = { n, ...data };
  const en = Math.abs(Number(n)) === 1 ? one : many;
  if (!isPL()) return fill(en.replace(CTX, ""), d);
  const forms = PL[`${one}|${many}`];
  return fill(Array.isArray(forms) ? forms[plIndex(n)] : en.replace(CTX, ""), d);
}

/** Marks a text for the dictionary; t() translates it when shown. */
export const N_ = s => s;

/** A constant map of labels translated when read. */
export function tmap(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === "string") Object.defineProperty(out, k, { get: () => t(v), enumerable: true, configurable: true });
    else out[k] = v;
  }
  return out;
}

/** Handlebars: {{ggt "text" name=…}} and {{ggtp n "one" "many"}}. */
export function registerHelpers() {
  Handlebars.registerHelper("ggt", (text, options) => t(text, options?.hash));
  Handlebars.registerHelper("ggtp", (n, one, many, options) => tn(n, one, many, options?.hash));
}
