/**
 * Tables from the Fallout: Equestria system (actor type "casino", before version 0.93.0 of the system) become this
 * module's tables (type "games-galore.table"): same name, picture, settings, owners, folder and prototype token.
 * Tokens on every scene are re-pointed to the new actor, then the old one is deleted. A hand in progress is voided
 * and the stakes go back to the players. The system's world settings for tables move over too.
 */
import { F, TYPE, OLD_TYPE } from "./util.mjs";
import { t } from "./i18n.mjs";
import { resync } from "./table.mjs";

const SYS = "foe-rpg";
/** First system version without its own gaming table. */
export const SYSTEM_WITHOUT_TABLE = "0.93.0";

/** Fallout: Equestria older than 0.93.0 still has its own table — the module waits for the update. */
export const waitsForSystem = () => game.system?.id === SYS && foundry.utils.isNewerVersion(SYSTEM_WITHOUT_TABLE, game.system.version);

/** A world setting the system saved earlier (its registration may be gone); undefined when missing. */
function oldSetting(key) {
  const doc = game.settings.storage.get("world")?.getSetting?.(`${SYS}.${key}`);
  const raw = doc?._source?.value ?? doc?.value;
  if (raw === undefined || raw === null) return undefined;
  try { return JSON.parse(raw); } catch { return raw; }
}

export async function migrateOldTables() {
  if (game.system.id !== SYS || !game.users.activeGM?.isSelf) return;
  if (waitsForSystem()) {
    if (game.actors.some(a => a.type === OLD_TYPE)) ui.notifications.info(t("Games Galore: update the Fallout: Equestria system to 0.93.0 or newer — then your gaming tables move to the module by themselves."));
    return;
  }
  if (!game.settings.get(F, "migrated")) {
    for (const [from, to] of [["casinoReach", "reach"], ["casinoChat", "chat"]]) {
      const v = oldSetting(from);
      if (typeof v === "boolean") await game.settings.set(F, to, v);
    }
    await game.settings.set(F, "migrated", true);
  }
  const old = game.actors.filter(a => a.type === OLD_TYPE);
  if (!old.length) return;
  let moved = 0;
  for (const actor of old) {
    try {
      const data = actor.toObject();
      delete data._id;
      data.type = TYPE;
      data.img = data.img?.replace(`systems/${SYS}/icons/casino`, `modules/${F}/icons/casino`);
      if (data.prototypeToken?.texture?.src) data.prototypeToken.texture.src = data.prototypeToken.texture.src.replace(`systems/${SYS}/icons/casino`, `modules/${F}/icons/casino`);
      const created = await Actor.implementation.create(data);
      if (!created) continue;
      for (const scene of game.scenes) {
        const updates = scene.tokens.filter(tk => tk.actorId === actor.id).map(tk => {
          const u = { _id: tk.id, actorId: created.id };
          if (tk.texture?.src?.startsWith(`systems/${SYS}/icons/casino`)) u["texture.src"] = tk.texture.src.replace(`systems/${SYS}/icons/casino`, `modules/${F}/icons/casino`);
          return u;
        });
        if (updates.length) await scene.updateEmbeddedDocuments("Token", updates);
      }
      await actor.delete();
      resync(created);
      moved++;
    } catch (err) {
      console.error(`${F} | could not move the table ${actor.name}`, err);
    }
  }
  if (moved) ui.notifications.info(t("Games Galore: {n} gaming table(s) moved from the Fallout: Equestria system.", { n: moved }));
}
