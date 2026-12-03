/**
 * Hazard — tradycyjna gra w dwie kości (poprzedniczka crapsa), przeciw bankowi stołu. Rzucający wybiera główną (5–9),
 * siedzący stawiają „za rzucającym” albo „przeciw”, a potem rzucający rzuca:
 *   - główna → wygrywa (nick); 2 lub 3 → przegrywa (out);
 *   - 11 → wygrywa przy głównej 7, przegrywa przy innych; 12 → wygrywa przy 6 i 8, przegrywa przy 5, 7, 9;
 *   - inna liczba to szansa: rzuca dalej, aż wypadnie szansa (wygrywa) albo główna (przegrywa).
 * Wypłaty 1:1 (zasada uproszczona). Przegrany rzucający oddaje kości następnemu. Kości są jawne.
 */
import { t } from "../i18n.mjs";

export const HAZARD_PLAYING = ["chance"];
export const MAINS = [5, 6, 7, 8, 9];
const clone = x => structuredClone(x);
const d6 = rand => 1 + Math.floor(rand() * 6);

export function hazardNewState() {
  return { game: "hazard", phase: "betting", seats: [], caster: null, main: null, chance: null, bets: {}, last: [], coup: 0, result: null };
}

/** Wynik pierwszego rzutu: "nick", "out" albo liczba (szansa). */
export function hazardOutcome(main, total) {
  if (total === main) return "nick";
  if (total === 2 || total === 3) return "out";
  if (total === 11) return main === 7 ? "nick" : "out";
  if (total === 12) return main === 6 || main === 8 ? "nick" : "out";
  return total;
}

/** Rzucający: zapisany, a gdy odszedł — pierwszy siedzący. */
export function casterOf(st) {
  const live = st.seats.filter(s => !s.leaving);
  return live.find(s => s.id === st.caster) ?? live[0] ?? null;
}

/** Zakład (0 — wycofanie). Pieniądze sprawdza i zdejmuje stół. */
export function hazardBet(st0, seat, side, amount) {
  if (st0.phase !== "betting") return { ok: false, why: t("The dice are already rolling — wait for the next main.") };
  if (side !== "with" && side !== "against") return { ok: false, why: t("Bet with or against the caster.") };
  const st = clone(st0);
  const n = Math.max(0, Math.floor(Number(amount) || 0));
  if (n) st.bets[seat.id] = { side, amount: n, actor: seat.actor, name: seat.name };
  else delete st.bets[seat.id];
  return { ok: true, state: st, log: [n ? t("> {name} bets {n} {side}", { name: seat.name, n, side: side === "with" ? t("with the caster") : t("against the caster") }) : t("> {name} withdraws the bet", { name: seat.name })] };
}

/** Rzucający wybiera główną. */
export function hazardMain(st0, seatId, main) {
  if (st0.phase !== "betting") return { ok: false, why: t("The main can be chosen only before the throw.") };
  if (casterOf(st0)?.id !== seatId) return { ok: false, why: t("Only the caster chooses the main.") };
  main = Math.floor(Number(main));
  if (!MAINS.includes(main)) return { ok: false, why: t("The main is 5, 6, 7, 8 or 9.") };
  const st = clone(st0);
  st.caster = seatId;
  st.main = main;
  return { ok: true, state: st, log: [t("> {name} calls a main of {n}", { name: casterOf(st).name, n: main })] };
}

/** Rozliczenie: wygrani dostają stawkę ×2 (1:1), przegrani zostawiają ją w banku. */
function settle(st, casterWins, log) {
  const payouts = [];
  let house = 0;
  for (const [seatId, b] of Object.entries(st.bets)) {
    const won = (b.side === "with") === casterWins;
    if (won) { payouts.push({ seatId, actor: b.actor, amount: b.amount * 2 }); house -= b.amount; }
    else house += b.amount;
  }
  const caster = casterOf(st);
  st.result = { casterWins, main: st.main, chance: st.chance, dice: st.last, caster: caster?.name ?? "" };
  log.push(casterWins ? t("> {name} WINS — bets with the caster pay 1:1", { name: caster?.name ?? "" }) : t("> {name} LOSES — bets against the caster pay 1:1", { name: caster?.name ?? "" }));
  st.coup += 1;
  st.bets = {};
  st.main = null;
  st.chance = null;
  st.phase = "betting";
  if (!casterWins) {
    const live = st.seats.filter(s => !s.leaving);
    const i = live.findIndex(s => s.id === caster?.id);
    st.caster = live.length ? live[(i + 1) % live.length].id : null;
  }
  return { ok: true, state: st, log, payouts, house, done: true };
}

/** Rzut rzucającego. */
export function hazardThrow(st0, seatId, { rand = Math.random, gm = false } = {}) {
  const caster = casterOf(st0);
  if (!caster || (caster.id !== seatId && !gm)) return { ok: false, why: t("Only the caster throws.") };
  if (!st0.main) return { ok: false, why: t("Choose the main first.") };
  if (st0.phase === "betting" && !Object.keys(st0.bets).length) return { ok: false, why: t("Nobody has placed a bet.") };
  const st = clone(st0);
  st.caster = caster.id;
  st.last = [d6(rand), d6(rand)];
  const total = st.last[0] + st.last[1];
  const log = [t("> {name} throws {a} + {b} = {n}", { name: caster.name, a: st.last[0], b: st.last[1], n: total })];
  if (st.phase === "betting") {
    const o = hazardOutcome(st.main, total);
    if (o === "nick") return settle(st, true, log);
    if (o === "out") return settle(st, false, log);
    st.chance = o;
    st.phase = "chance";
    st.result = null;
    log.push(t("> The chance is {n} — throw again until {n} (win) or {main} (lose)", { n: o, main: st.main }));
    return { ok: true, state: st, log };
  }
  if (total === st.chance) return settle(st, true, log);
  if (total === st.main) return settle(st, false, log);
  return { ok: true, state: st, log };
}
