/**
 * Kości kłamcy — czyste zasady (bez Foundry). Każdy ma kości w zakrytym kubku; gracze kolejno licytują „co najmniej N
 * kości z X oczkami na całym stole” albo sprawdzają poprzednika. Kto się pomylił, traci kość; ostatni z kośćmi bierze
 * pulę z wpisowego. Jedynki mogą być dzikie (liczą się jako każde oczka) — wtedy licytacja jedynek ma osobną skalę.
 *
 * Stan jest jawny (liczby kości, licytacja, pula), a kości w kubkach są w sekrecie `{ cups: { seatId: [1..6] } }`,
 * który trzyma tylko przeglądarka MG. Funkcje nie zmieniają argumentów: zwracają nowy stan.
 */
import { t } from "../i18n.mjs";

export const LIARS_PLAYING = ["bidding"];
const clone = x => structuredClone(x);
const d6 = rand => 1 + Math.floor(rand() * 6);

export function liarsNewState() {
  return { game: "liars", phase: "waiting", match: 0, round: 0, seats: [], turn: null, bid: null, pot: 0, starter: 0, last: null };
}

/** Miejsca, które grają w bieżącej partii i mają jeszcze kości. */
export const activeSeats = st => st.seats.filter(s => s.inMatch && !s.out && s.dice > 0);
const diceOnTable = st => activeSeats(st).reduce((n, s) => n + s.dice, 0);

/** Następne grające miejsce po indeksie `from` (indeks w st.seats) albo null. */
function nextActive(st, from) {
  const n = st.seats.length;
  for (let k = 1; k <= n; k++) {
    const i = (from + k) % n;
    const s = st.seats[i];
    if (s.inMatch && !s.out && s.dice > 0) return i;
  }
  return null;
}

/** Czy licytacja jest dozwolona: { ok, why }. `opening` — pierwsza licytacja rundy. */
export function liarsLegalBid(last, qty, face, { wild = true, opening = !last, total = Infinity } = {}) {
  qty = Math.floor(Number(qty)); face = Math.floor(Number(face));
  if (!(qty >= 1) || !(face >= 1 && face <= 6)) return { ok: false, why: t("Bid at least one die with 1 to 6 pips.") };
  if (qty > total) return { ok: false, why: t("There are only {n} dice on the table.", { n: total }) };
  if (!last) {
    if (wild && face === 1 && opening) return { ok: false, why: t("With wild ones, a round can't open on ones.") };
    return { ok: true };
  }
  let ok;
  if (!wild || (last.face !== 1 && face !== 1)) ok = qty > last.qty || (qty === last.qty && face > last.face);
  else if (last.face !== 1 && face === 1) ok = qty >= Math.ceil(last.qty / 2);
  else if (last.face === 1 && face === 1) ok = qty > last.qty;
  else ok = qty >= last.qty * 2 + 1;
  if (ok) return { ok: true };
  if (wild && face === 1 && last.face !== 1) return { ok: false, why: t("Ones: at least half of the last bid ({n}).", { n: Math.ceil(last.qty / 2) }) };
  if (wild && last.face === 1 && face !== 1) return { ok: false, why: t("From ones back to other pips: at least {n}.", { n: last.qty * 2 + 1 }) };
  return { ok: false, why: t("Bid higher: more dice, or as many dice with more pips.") };
}

/** Nowa runda: wszyscy grający rzucają; licytację zaczyna `st.starter`. */
function rollRound(st, rand) {
  const cups = {};
  for (const s of activeSeats(st)) cups[s.id] = Array.from({ length: s.dice }, () => d6(rand)).sort((a, b) => a - b);
  st.round += 1;
  st.bid = null;
  st.phase = "bidding";
  if (!activeSeats(st).includes(st.seats[st.starter])) st.starter = nextActive(st, st.starter) ?? 0;
  st.turn = st.starter;
  for (const s of st.seats) s.lastAction = "";
  return { cups };
}

/**
 * Nowa partia. `paid` — id miejsc, które zapłaciły wpisowe (stół zdjął je już z kart postaci); `dice` — kości na gracza.
 * Zwraca { ok, state, secret, log } albo { ok:false, why }.
 */
export function liarsStart(st0, { paid = [], ante = 0, dice = 5, rand = Math.random } = {}) {
  if (st0.phase !== "waiting") return { ok: false, why: t("A match is already in progress.") };
  if (paid.length < 2) return { ok: false, why: t("At least two players who can pay the entry fee are needed.") };
  const st = clone(st0);
  st.match += 1;
  st.round = 0;
  st.pot = ante * paid.length;
  st.last = null;
  for (const s of st.seats) Object.assign(s, { inMatch: paid.includes(s.id), out: false, dice: paid.includes(s.id) ? dice : 0, lastAction: "" });
  st.starter = st.seats.findIndex(s => s.inMatch);
  const secret = rollRound(st, rand);
  return { ok: true, state: st, secret, log: [t("> NEW MATCH — {n} players, pot {pot}", { n: paid.length, pot: st.pot })] };
}

/** Po odświeżeniu strony u MG: kubki przepadły — runda od nowa, liczby kości i pula zostają. */
export function liarsReroll(st0, { rand = Math.random } = {}) {
  if (st0.phase !== "bidding") return { ok: false, why: "" };
  const st = clone(st0);
  const secret = rollRound(st, rand);
  return { ok: true, state: st, secret, log: [t("> The cups were lost — everyone rolls again")] };
}

/** Licytacja gracza, który ma ruch. */
export function liarsBid(st0, secret, seatId, qty, face, { wild = true } = {}) {
  if (st0.phase !== "bidding") return { ok: false, why: t("No match is in progress.") };
  const me = st0.seats[st0.turn];
  if (!me || me.id !== seatId) return { ok: false, why: t("It's not your turn.") };
  const legal = liarsLegalBid(st0.bid, qty, face, { wild, opening: !st0.bid, total: diceOnTable(st0) });
  if (!legal.ok) return legal;
  const st = clone(st0);
  qty = Math.floor(qty); face = Math.floor(face);
  st.bid = { seat: seatId, qty, face };
  st.seats[st.turn].lastAction = `${qty}×${face}`;
  st.turn = nextActive(st, st.turn);
  return { ok: true, state: st, secret, log: [t("> {name} bids {qty} × {face}", { name: me.name, qty, face })] };
}

/** Ile kości pasuje do licytacji (jedynki dzikie, gdy licytowano inne oczka). */
export function countMatching(cups, face, wild = true) {
  return Object.values(cups).flat().filter(d => d === face || (wild && face !== 1 && d === 1)).length;
}

/** Odebranie kości przegranemu i dalszy ciąg: nowa runda albo koniec partii. */
function loseDie(st, loserIdx, rand, rake, log) {
  const loser = st.seats[loserIdx];
  loser.dice -= 1;
  if (loser.dice <= 0) { loser.out = true; log.push(t("> {name} has no dice left", { name: loser.name })); }
  st.starter = loser.out ? (nextActive(st, loserIdx) ?? 0) : loserIdx;
  const left = activeSeats(st);
  if (left.length <= 1) return finish(st, left[0] ?? null, rake, log);
  return { ok: true, state: st, secret: rollRound(st, rand), log };
}

/** Koniec partii: pula dla zwycięzcy minus prowizja domu. */
function finish(st, winner, rake, log) {
  const pot = st.pot;
  const cut = winner ? Math.floor(pot * (Number(rake) || 0) / 100) : pot;
  const payouts = winner ? [{ seatId: winner.id, actor: winner.actor, amount: pot - cut }] : [];
  if (winner) log.push(t("> {name} WINS THE MATCH and takes {n}", { name: winner.name, n: pot - cut }));
  st.winner = winner ? { name: winner.name, amount: pot - cut } : null;
  st.phase = "waiting";
  st.turn = null;
  st.bid = null;
  st.pot = 0;
  for (const s of st.seats) s.inMatch = false;
  return { ok: true, state: st, secret: { cups: {} }, log, done: true, payouts, house: cut };
}

/** „Kłamiesz!” — sprawdzenie ostatniej licytacji przez gracza, który ma ruch. */
export function liarsCall(st0, secret, seatId, { wild = true, rand = Math.random, rake = 0 } = {}) {
  if (st0.phase !== "bidding") return { ok: false, why: t("No match is in progress.") };
  const me = st0.seats[st0.turn];
  if (!me || me.id !== seatId) return { ok: false, why: t("It's not your turn.") };
  if (!st0.bid) return { ok: false, why: t("There's no bid to challenge yet.") };
  const st = clone(st0);
  const cups = secret?.cups ?? {};
  const count = countMatching(cups, st.bid.face, wild);
  const bidderIdx = st.seats.findIndex(s => s.id === st.bid.seat);
  const callerIdx = st.turn;
  const loserIdx = count >= st.bid.qty ? callerIdx : bidderIdx;
  const bidder = st.seats[bidderIdx];
  st.last = {
    bid: st.bid, count, caller: me.name, bidder: bidder?.name ?? "", loser: st.seats[loserIdx]?.name ?? "",
    cups: st.seats.filter(s => cups[s.id]).map(s => ({ name: s.name, dice: cups[s.id] }))
  };
  const log = [
    t("> {name}: “LIAR!” — {qty} × {face} bid, {count} on the table", { name: me.name, qty: st.bid.qty, face: st.bid.face, count }),
    t("> {name} loses a die", { name: st.seats[loserIdx].name })
  ];
  const r = loseDie(st, loserIdx, rand, rake, log);
  r.reveal = st.last;
  return r;
}

/** Gracz odchodzi w trakcie partii: odpada (jego wpisowe zostaje w puli); kolejka idzie dalej. */
export function liarsLeave(st0, secret, seatId, { rand = Math.random, rake = 0 } = {}) {
  const idx = st0.seats.findIndex(s => s.id === seatId);
  const seat = st0.seats[idx];
  if (st0.phase !== "bidding" || !seat?.inMatch || seat.out) return { ok: true, state: st0, secret, log: [] };
  const st = clone(st0);
  Object.assign(st.seats[idx], { out: true, dice: 0 });
  const cups = { ...(secret?.cups ?? {}) };
  delete cups[seatId];
  const log = [t("> {name} drops out of the match", { name: seat.name })];
  const left = activeSeats(st);
  if (left.length <= 1) return finish(st, left[0] ?? null, rake, log);
  if (st.turn === idx) st.turn = nextActive(st, idx);
  if (st.starter === idx) st.starter = nextActive(st, idx) ?? 0;
  return { ok: true, state: st, secret: { cups }, log };
}
