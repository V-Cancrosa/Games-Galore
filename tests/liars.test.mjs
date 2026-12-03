import { test } from "node:test";
import assert from "node:assert/strict";
import { liarsNewState, liarsStart, liarsBid, liarsCall, liarsLeave, liarsReroll, liarsLegalBid, countMatching, activeSeats } from "../scripts/games/liars.mjs";

const seat = (id) => ({ id, name: id.toUpperCase(), actor: `Actor.${id}`, leaving: false });
const seq = vals => { let i = 0; return () => vals[i++ % vals.length]; };
function table(n = 3) {
  const st = liarsNewState();
  st.seats = ["a", "b", "c", "d"].slice(0, n).map(seat);
  return st;
}

test("bids must go up: more dice, or as many dice with more pips", () => {
  const last = { qty: 3, face: 4 };
  assert.equal(liarsLegalBid(last, 3, 5, { wild: false }).ok, true);
  assert.equal(liarsLegalBid(last, 4, 2, { wild: false }).ok, true);
  assert.equal(liarsLegalBid(last, 3, 4, { wild: false }).ok, false);
  assert.equal(liarsLegalBid(last, 2, 6, { wild: false }).ok, false);
});

test("wild ones: half to switch to ones, double plus one to leave them, no opening on ones", () => {
  assert.equal(liarsLegalBid(null, 2, 1, { wild: true, opening: true }).ok, false);
  assert.equal(liarsLegalBid(null, 2, 1, { wild: false, opening: true }).ok, true);
  assert.equal(liarsLegalBid({ qty: 5, face: 4 }, 3, 1).ok, true);
  assert.equal(liarsLegalBid({ qty: 5, face: 4 }, 2, 1).ok, false);
  assert.equal(liarsLegalBid({ qty: 3, face: 1 }, 7, 2).ok, true);
  assert.equal(liarsLegalBid({ qty: 3, face: 1 }, 6, 6).ok, false);
  assert.equal(liarsLegalBid({ qty: 3, face: 1 }, 4, 1).ok, true);
});

test("ones count for other pips only when wild", () => {
  const cups = { a: [1, 4, 4], b: [1, 2, 6] };
  assert.equal(countMatching(cups, 4, true), 4);
  assert.equal(countMatching(cups, 4, false), 2);
  assert.equal(countMatching(cups, 1, true), 2);
});

test("a match starts only with two paying players and rolls a cup for each", () => {
  assert.equal(liarsStart(table(), { paid: ["a"], ante: 10 }).ok, false);
  const r = liarsStart(table(), { paid: ["a", "b"], ante: 10, dice: 5, rand: Math.random });
  assert.equal(r.ok, true);
  assert.equal(r.state.pot, 20);
  assert.deepEqual(Object.keys(r.secret.cups).sort(), ["a", "b"]);
  assert.equal(r.secret.cups.a.length, 5);
  assert.equal(r.state.seats.find(s => s.id === "c").inMatch, false);
  assert.equal(r.state.phase, "bidding");
});

test("a wrong challenge costs the caller a die and the loser starts the next round", () => {
  let r = liarsStart(table(2), { paid: ["a", "b"], ante: 10, dice: 2, rand: seq([0.5]) });
  const cups = { a: [4, 4], b: [4, 2] };                       // trzy czwórki
  r = liarsBid(r.state, { cups }, "a", 3, 4, { wild: true });
  assert.equal(r.ok, true);
  assert.equal(liarsBid(r.state, { cups }, "a", 4, 4).ok, false); // nie jego kolej
  r = liarsCall(r.state, { cups }, "b", { wild: true, rand: seq([0.1]) });
  assert.equal(r.reveal.count, 3);
  assert.equal(r.state.seats[1].dice, 1);
  assert.equal(r.state.turn, 1);                                // przegrany zaczyna
});

test("the last player with dice takes the pot minus the house cut", () => {
  let r = liarsStart(table(2), { paid: ["a", "b"], ante: 50, dice: 1, rand: seq([0]) });
  const cups = { a: [2], b: [3] };
  r = liarsBid(r.state, { cups }, "a", 2, 6, { wild: false });
  r = liarsCall(r.state, { cups }, "b", { wild: false, rake: 10 });
  assert.equal(r.done, true);
  assert.deepEqual(r.payouts, [{ seatId: "b", actor: "Actor.b", amount: 90 }]);
  assert.equal(r.house, 10);
  assert.equal(r.state.phase, "waiting");
});

test("a player leaving on their turn passes the turn on; the match goes on", () => {
  let r = liarsStart(table(3), { paid: ["a", "b", "c"], ante: 10, dice: 3, rand: Math.random });
  const turnId = r.state.seats[r.state.turn].id;
  r = liarsLeave(r.state, r.secret, turnId);
  assert.equal(r.state.phase, "bidding");
  assert.notEqual(r.state.seats[r.state.turn].id, turnId);
  assert.equal(activeSeats(r.state).length, 2);
  assert.equal(r.secret.cups[turnId], undefined);
});

test("after the GM reloads, the round is rolled again with the same dice counts and pot", () => {
  let r = liarsStart(table(2), { paid: ["a", "b"], ante: 10, dice: 4, rand: Math.random });
  r.state.seats[0].dice = 2;
  const again = liarsReroll(r.state, { rand: Math.random });
  assert.equal(again.secret.cups.a.length, 2);
  assert.equal(again.secret.cups.b.length, 4);
  assert.equal(again.state.pot, 20);
  assert.equal(again.state.round, r.state.round + 1);
});
