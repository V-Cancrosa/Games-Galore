/**
 * Katalog gier stołu. MG w ustawieniach świata wybiera, które gry istnieją w jego świecie; stół, który już ma grę
 * wyłączoną później, gra w nią dalej (gra stołu zawsze jest na liście).
 */
import { t, N_ } from "./i18n.mjs";

export const GAME_LIST = [
  { id: "liars", label: "Liar's dice", kind: "dice", fits: N_("anywhere: a tavern, a port, the wasteland") },
  { id: "hazard", label: "Hazard", kind: "dice", fits: N_("fantasy and historical worlds, gambling dens") },
  { id: "blackjack", label: "Blackjack", kind: "cards", fits: N_("casinos: modern, post-apocalyptic, cyberpunk, sci-fi") },
  { id: "holdem", label: "Texas Hold'em", kind: "cards", fits: N_("casinos and card rooms: modern, Wild West, cyberpunk, sci-fi") }
];
export const GAME_IDS = GAME_LIST.map(g => g.id);
export const KINDS = { dice: N_("Dice games"), cards: N_("Card games") };

/** Gry do wyboru: włączone w świecie (null — wszystkie) i zawsze bieżąca gra stołu. */
export function gamesFor(enabled, current = null) {
  const on = Array.isArray(enabled) ? enabled : GAME_IDS;
  return GAME_LIST.filter(g => on.includes(g.id) || g.id === current);
}

const F = "games-galore";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[c]);

/** Gry włączone w tym świecie (ustawienie „games”). */
export function enabledGames() {
  try { return game.settings.get(F, "games"); } catch { return null; }
}

/** Ustawienie świata i okno z polami do zaznaczenia (Konfiguracja → Games Galore → Gry w tym świecie). */
export function registerCatalogSettings() {
  game.settings.register(F, "games", { scope: "world", config: false, type: Array, default: GAME_IDS });
  class Menu extends foundry.applications.api.ApplicationV2 { async render() { openGamesDialog(); return this; } }
  game.settings.registerMenu(F, "gamesMenu", {
    name: "GAMESGALORE.Settings.Games.Name", label: "GAMESGALORE.Settings.Games.Label", hint: "GAMESGALORE.Settings.Games.Hint",
    icon: "fa-solid fa-dice", type: Menu, restricted: true
  });
}

export async function openGamesDialog() {
  const on = enabledGames() ?? GAME_IDS;
  const groups = Object.entries(KINDS).map(([kind, label]) => `<fieldset><legend>${esc(t(label))}</legend>${
    GAME_LIST.filter(g => g.kind === kind).map(g => `<label class="gg-game-pick"><input type="checkbox" name="${g.id}" ${on.includes(g.id) ? "checked" : ""}>
      <b>${esc(t(g.label))}</b> <span class="hint">— ${esc(t(g.fits))}</span></label>`).join("")}</fieldset>`).join("");
  const picked = await foundry.applications.api.DialogV2.wait({
    window: { title: t("Games in this world") }, position: { width: 520 }, rejectClose: false,
    content: `<p class="hint">${esc(t("Only the games ticked here can be chosen for a gaming table. A table that already plays a game you untick keeps playing it."))}</p>${groups}`,
    buttons: [{
      action: "save", label: t("Save"), icon: "fa-solid fa-floppy-disk", default: true,
      callback: (ev, button) => GAME_IDS.filter(id => button.form.elements[id]?.checked)
    }, { action: "cancel", label: t("Cancel") }]
  });
  if (Array.isArray(picked)) await game.settings.set(F, "games", picked);
  return picked;
}
