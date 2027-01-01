import type { Game } from "../../core/Game";
import { encodeGame, saveInfo } from "../../features/save/SaveGame";

export const places = ["auto", "1", "2", "3"] as const;
export type Place = (typeof places)[number];
export const prefix = "survival-game.v1.";
export const defaults = {
  autosave: true,
  map: true,
  weather: true,
  tracker: true,
  sfx: true,
  music: true,
};
export type Preferences = typeof defaults;
export function preferences() {
  const values = { ...defaults };
  try {
    const saved = JSON.parse(localStorage.getItem(prefix + "settings") ?? "{}");
    for (const k of Object.keys(values) as (keyof Preferences)[]) {
      if (typeof saved?.[k] === "boolean") values[k] = saved[k];
    }
  } catch {
    /* Vẫn dùng cài đặt trong bộ nhớ khi trình duyệt chặn lưu trữ. */
  }
  return values;
}
export function readSlot(place: Place) {
  try {
    const raw = localStorage.getItem(prefix + place);
    if (!raw) return { place, status: "empty" as const };
    return { place, status: "ok" as const, raw, ...saveInfo(raw) };
  } catch {
    return { place, status: "unavailable" as const };
  }
}
export function newest() {
  return places
    .map(readSlot)
    .filter((s) => s.status === "ok")
    .sort((a, b) => b.savedAt - a.savedAt)[0];
}
export class SaveLibrary {
  readonly options = preferences();
  seconds = 0;
  save(game: Game, place: Place) {
    const raw = encodeGame(game);
    localStorage.setItem(prefix + place, raw);
    if (place === "auto") this.seconds = 0;
  }
  tick(game: Game, dt: number, flush = false) {
    if (game.dead || !this.options.autosave) return;
    if (!game.paused) this.seconds += dt;
    if (this.seconds < 30 && !flush) return;
    this.seconds = 0;
    try {
      this.save(game, "auto");
      return true;
    } catch {
      game.say("Không tự lưu được. Nhấn Esc để xuất tệp.", "#ffbc8a");
      return false;
    }
  }
}
