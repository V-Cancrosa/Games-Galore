import { test } from "node:test";
import assert from "node:assert/strict";
import { newDeck, bjValue, bjSettleHand, evaluateBest, compareScore, buildPots, cardInfo, ponyDeck } from "../scripts/rules.mjs";
import { tn, plIndex } from "../scripts/i18n.mjs";
import PL from "../scripts/lang-pl.mjs";

test("a shoe of two decks has 104 different-looking cards", () => {
  const d = newDeck(2);
  assert.equal(d.length, 104);
  assert.equal(new Set(d).size, 52);
});

test("blackjack values: soft and hard aces", () => {
  assert.deepEqual([bjValue(["AS", "6H"]).total, bjValue(["AS", "6H"]).soft], [17, true]);
  assert.equal(bjValue(["AS", "6H", "9C"]).total, 16);
  assert.equal(bjValue(["KS", "QH", "2C"]).total, 22);
});

test("a natural blackjack pays 3:2, a push returns the stake", () => {
  const bj = bjSettleHand({ cards: ["AS", "KH"], bet: 10 }, ["9S", "8D"], false);
  assert.equal(bj.payout, 25);
  const push = bjSettleHand({ cards: ["TS", "8H"], bet: 10 }, ["9S", "9D"], false);
  assert.equal(push.payout, 10);
});

test("poker: a flush beats a straight", () => {
  const flush = evaluateBest(["2H", "7H", "9H", "JH", "KH", "3C", "4D"]);
  const straight = evaluateBest(["5S", "6H", "7D", "8C", "9S", "2D", "KC"]);
  assert.ok(compareScore(flush.score ?? flush, straight.score ?? straight) > 0);
});

test("side pots for an all-in", () => {
  const pots = buildPots([{ id: "a", amount: 50 }, { id: "b", amount: 100 }, { id: "c", amount: 100 }]);
  assert.deepEqual(pots, [{ amount: 150, eligible: ["a", "b", "c"] }, { amount: 100, eligible: ["b", "c"] }]);
});

test("without Foundry the deck is classic (no princess queens)", () => {
  assert.equal(ponyDeck(), false);
  assert.equal(cardInfo("QH").queen, "");
});

test("Polish plural forms exist for every currency", () => {
  assert.deepEqual([plIndex(1), plIndex(3), plIndex(5), plIndex(22)], [0, 1, 2, 1]);
  for (const k of ["{n} cap|{n} caps", "{n} chip|{n} chips", "{n} gp|{n} gp"]) assert.equal(PL[k].length, 3, k);
  assert.equal(tn(5, "{n} chip", "{n} chips"), "5 chips");
});
