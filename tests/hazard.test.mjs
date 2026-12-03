import { test } from "node:test";
import assert from "node:assert/strict";
import { hazardNewState, hazardOutcome, hazardBet, hazardMain, hazardThrow } from "../scripts/games/hazard.mjs";

const seat = id => ({ id, name: id.toUpperCase(), actor: `Actor.${id}`, leaving: false });
// kości: rand → 1 + floor(r*6); r = (k - 1) / 6 daje k
const dice = (...ks) => { let i = 0; return () => (ks[i++] - 1) / 6 + 0.01; };
function ready(main = 7) {
  let st = hazardNewState();
  st.seats = [seat("a"), seat("b")];
  st = hazardMain(st, "a", main).state;
  st = hazardBet(st, st.seats[0], "with", 10).state;
  return hazardBet(st, st.seats[1], "against", 20).state;
}

test("first throw table", () => {
  for (const m of [5, 6, 7, 8, 9]) {
    assert.equal(hazardOutcome(m, m), "nick");
    assert.equal(hazardOutcome(m, 2), "out");
    assert.equal(hazardOutcome(m, 3), "out");
  }
  assert.equal(hazardOutcome(7, 11), "nick");
  for (const m of [5, 6, 8, 9]) assert.equal(hazardOutcome(m, 11), "out");
  for (const m of [6, 8]) assert.equal(hazardOutcome(m, 12), "nick");
  for (const m of [5, 7, 9]) assert.equal(hazardOutcome(m, 12), "out");
  assert.equal(hazardOutcome(7, 4), 4);
});

test("only the caster picks a main from 5 to 9", () => {
  const st = hazardNewState();
  st.seats = [seat("a"), seat("b")];
  assert.equal(hazardMain(st, "b", 7).ok, false);
  assert.equal(hazardMain(st, "a", 4).ok, false);
  assert.equal(hazardMain(st, "a", 9).ok, true);
});

test("a nick pays bets with the caster 1:1; the caster keeps the dice", () => {
  const r = hazardThrow(ready(7), "a", { rand: dice(3, 4) });
  assert.equal(r.done, true);
  assert.deepEqual(r.payouts, [{ seatId: "a", actor: "Actor.a", amount: 20 }]);
  assert.equal(r.house, 10);
  assert.equal(r.state.caster, "a");
  assert.deepEqual(r.state.bets, {});
});

test("a chance: thrown again until the chance (win) or the main (lose); the losing caster passes the dice", () => {
  let r = hazardThrow(ready(7), "a", { rand: dice(2, 2) });
  assert.equal(r.state.phase, "chance");
  assert.equal(r.state.chance, 4);
  r = hazardThrow(r.state, "a", { rand: dice(5, 5) });          // 10 — nic
  assert.equal(r.state.phase, "chance");
  r = hazardThrow(r.state, "a", { rand: dice(3, 4) });          // 7 — główna, przegrana
  assert.deepEqual(r.payouts, [{ seatId: "b", actor: "Actor.b", amount: 40 }]);
  assert.equal(r.house, -10);
  assert.equal(r.state.caster, "b");
});

test("no throw without a main or without bets; bets close once the dice roll", () => {
  let st = hazardNewState();
  st.seats = [seat("a")];
  assert.equal(hazardThrow(st, "a").ok, false);
  st = hazardMain(st, "a", 6).state;
  assert.equal(hazardThrow(st, "a").ok, false);
  const r = hazardThrow(ready(7), "a", { rand: dice(2, 2) });
  assert.equal(hazardBet(r.state, r.state.seats[1], "with", 5).ok, false);
});
