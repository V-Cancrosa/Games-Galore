/**
 * Games Galore — card games at the table for Foundry VTT, in any game system: blackjack with an automatic dealer and
 * Texas Hold'em, as a "Gaming table" actor with a token on the map. Players bet with the system's money
 * (Fallout: Equestria caps, D&D 5e gold) or with casino chips.
 *
 * Rules: rules.mjs; the table's logic and its secret cards: table.mjs; the table window: sheet.mjs.
 * The gaming table used to be part of the Fallout: Equestria system — old tables move here by themselves (migrate.mjs).
 */
import { F, TYPE } from "./util.mjs";
import { t, registerHelpers } from "./i18n.mjs";
import { casinoDataClass } from "./rules.mjs";
import { FoeCasinoSheet } from "./sheet.mjs";
import { registerCasinoSettings, registerCasinoHooks } from "./table.mjs";
import { migrateOldTables, waitsForSystem } from "./migrate.mjs";
import { gamesFor, enabledGames } from "./catalog.mjs";

Hooks.once("init", () => {
  registerCasinoSettings();
  registerHelpers();
  CONFIG.Actor.dataModels[TYPE] = casinoDataClass();
  const Actors = foundry.documents.collections?.Actors ?? globalThis.Actors;
  Actors.registerSheet(F, FoeCasinoSheet, { types: [TYPE], makeDefault: true, label: "GAMESGALORE.SheetLabel" });
  registerCasinoHooks();
});

Hooks.once("ready", () => {
  if (game.user.isGM) migrateOldTables().catch(err => console.error(`${F} | moving old tables`, err));
});

/** "Gaming table" button in the actors sidebar (for whoever may create actors). */
Hooks.on("renderActorDirectory", (app, html) => {
  const root = html instanceof HTMLElement ? html : html?.[0];
  if (!root || !game.user.can("ACTOR_CREATE") || waitsForSystem() || root.querySelector(".gg-new-table")) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "gg-new-table";
  btn.innerHTML = `<i class="fa-solid fa-dice"></i> ${t("Gaming table")}`;
  btn.title = t("A new gaming table (blackjack or Texas Hold'em) — the dealer, bets and the casino bank are set on its sheet. Then drag it onto the map.");
  btn.addEventListener("click", () => newTable().catch(err => { console.error(`${F} | new table`, err); ui.notifications.error(err.message); }));
  const bar = root.querySelector(".header-actions");
  if (bar) bar.append(btn);
  else (root.querySelector(".directory-header") ?? root).prepend(btn);
});

/** A new gaming table: pick the game, create the actor and open its sheet (stakes, dealer and bank are set there). */
export async function newTable() {
  const games = gamesFor(enabledGames());
  if (!games.length) return ui.notifications.warn(t("No games are switched on in this world (Settings → Games Galore)."));
  const icon = { dice: "fa-solid fa-dice", cards: "fa-solid fa-diamond" };
  const pick = await foundry.applications.api.DialogV2.wait({
    window: { title: t("Gaming table") }, position: { width: 460 }, rejectClose: false,
    content: `<p>${t("Which game?")}</p><p class="hint">${t("You can change the game later on the table's sheet, while nobody sits at it.")}</p>`,
    buttons: games.map((g, i) => ({ action: g.id, label: t(g.label), icon: icon[g.kind], default: i === 0 }))
  });
  const g = games.find(x => x.id === pick);
  if (!g) return null;
  const actor = await Actor.implementation.create({ name: t("{game} table", { game: t(g.label) }), type: TYPE, system: { game: g.id } });
  actor?.sheet?.render(true);
  return actor;
}

Hooks.once("setup", () => {
  const api = { newTable };
  const mod = game.modules.get(F);
  if (mod) mod.api = api;
});
