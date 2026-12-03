/**
 * What players bet with.
 *   "auto" — the system's own money where Games Galore knows it, casino chips everywhere else:
 *       Fallout: Equestria and Fallout 2d20 — caps; D&D 5e and Pathfinder 1e — gold pieces; Pathfinder 2e — gold
 *       (coins are items: paid out and taken in through the system's own coin functions); Shadowrun 5e — nuyen;
 *       Warhammer Fantasy 4e — brass pennies (coins are items, the change is counted out again);
 *       Imperium Maledictum — solars. Call of Cthulhu, Delta Green, City of Mist, Wrath & Glory and the rest — chips
 *       (their money is a rating or a tier, not coins in a pocket).
 *   "chips" — always casino chips (kept on the character by this module; the GM hands them out at the table's cashier).
 *   "custom" — a number field of the character chosen by the GM (e.g. system.currency.gp) with its own name.
 */
import { F } from "./util.mjs";
import { tn, N_ } from "./i18n.mjs";

const CHIPS = `flags.${F}.chips`;
const UNITS = {
  caps: [N_("{n} cap"), N_("{n} caps")],
  gp: [N_("{n} gp"), N_("{n} gp")],
  nuyen: [N_("{n}¥"), N_("{n}¥")],
  solars: [N_("{n} solar"), N_("{n} solars")],
  pennies: [N_("{n} brass penny"), N_("{n} brass pennies")],
  chips: [N_("{n} chip"), N_("{n} chips")]
};
const unit = key => n => tn(n, ...UNITS[key]);

const num = v => Math.max(0, Math.floor(Number(v) || 0));
const getPath = (actor, path) => num(foundry.utils.getProperty(actor ?? {}, path));

/** Money kept in one number field of the character. */
const field = (path, text) => ({
  id: path, chips: path === CHIPS, text,
  get: actor => getPath(actor, path),
  add: (actor, delta) => actor.update({ [path]: Math.max(0, getPath(actor, path) + Math.round(delta)) })
});

/** Warhammer Fantasy 4e: coins are "money" items (coinValue in brass pennies); the change is counted out again. */
const WFRP_MONEY = {
  id: "wfrp4e", chips: false, text: unit("pennies"),
  get: actor => actor?.items?.filter(i => i.type === "money")
    .reduce((s, i) => s + num(i.system?.quantity?.value) * num(i.system?.coinValue?.value), 0) ?? 0,
  async add(actor, delta) {
    const coins = actor.items.filter(i => i.type === "money" && num(i.system?.coinValue?.value) > 0)
      .sort((a, b) => num(b.system.coinValue.value) - num(a.system.coinValue.value));
    let brass = Math.max(0, WFRP_MONEY.get(actor) + Math.round(delta));
    if (!coins.length) {
      if (brass > 0) await actor.createEmbeddedDocuments("Item", [{ name: "Brass Penny", type: "money", system: { coinValue: { value: 1 }, quantity: { value: brass } } }]);
      return;
    }
    const updates = coins.map(c => {
      const value = num(c.system.coinValue.value);
      const qty = Math.trunc(brass / value);
      brass %= value;
      return { _id: c.id, "system.quantity.value": qty };
    });
    await actor.updateEmbeddedDocuments("Item", updates);
  }
};

/** Pathfinder 2e: coins are items; the system adds and removes them by value. */
const PF2E_GOLD = {
  id: "pf2e", chips: false, text: unit("gp"),
  get: actor => num(actor?.inventory?.coins?.goldValue),
  async add(actor, delta) {
    const n = Math.round(delta);
    if (n > 0) await actor.inventory.addCoins({ gp: n });
    else if (n < 0) await actor.inventory.removeCoins({ gp: -n }, { byValue: true });
  }
};

/** Known systems (system id → money). */
export const KNOWN = {
  "foe-rpg": field("system.caps", unit("caps")),
  fallout: field("system.currency.caps", unit("caps")),
  dnd5e: field("system.currency.gp", unit("gp")),
  pf1: field("system.currency.gp", unit("gp")),
  pf2e: PF2E_GOLD,
  shadowrun5e: field("system.nuyen", unit("nuyen")),
  wfrp4e: WFRP_MONEY,
  impmal: field("system.solars", unit("solars"))
};
export const CHIP_MONEY = field(CHIPS, unit("chips"));

const setting = key => { try { return game.settings.get(F, key); } catch { return undefined; } };

/** Current money: { id, chips, text(n), get(actor), add(actor, delta) }. */
export function currency() {
  const mode = setting("currency") ?? "auto";
  if (mode === "custom") {
    const path = String(setting("currencyPath") ?? "").trim();
    const name = String(setting("currencyName") ?? "").trim();
    if (path) return field(path, n => (name ? `${n} ${name}` : String(n)));
  }
  if (mode === "auto") {
    const known = KNOWN[game.system?.id];
    if (known === PF2E_GOLD && typeof CONFIG?.PF2E === "undefined") return CHIP_MONEY;
    if (known) return known;
  }
  return CHIP_MONEY;
}

/** Money of a character (never below 0). */
export const capsOf = actor => (actor ? currency().get(actor) : 0);
/** "25 caps", "25 gp", "25¥", "25 chips". */
export const capsText = n => currency().text(Number(n) || 0);
/** Adds (or with a minus takes) money. */
export const addMoney = (actor, delta) => currency().add(actor, delta);
/** Sets a character's money (the cashier). */
export const setMoney = (actor, n) => currency().add(actor, num(n) - capsOf(actor));
