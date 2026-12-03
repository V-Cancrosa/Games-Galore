import { test } from "node:test";
import assert from "node:assert/strict";
import { gamesFor, GAME_IDS } from "../scripts/catalog.mjs";

test("all games by default; the table's own game always stays on the list", () => {
  assert.equal(gamesFor(null).length, GAME_IDS.length);
  assert.deepEqual(gamesFor(["liars"], "blackjack").map(g => g.id), ["liars", "blackjack"]);
  assert.deepEqual(gamesFor([], "hazard").map(g => g.id), ["hazard"]);
});
