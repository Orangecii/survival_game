import { Config } from "../config/game.config";
import type { Game } from "../core/Game";
import { element } from "./dom";

export function createHUD(onRestart: () => void) {
  const stats = [
    { key: "hp", label: "❤️ Máu", color: "#e5484d" },
    { key: "hunger", label: "🍖 Đói", color: "#f5a524" },
    { key: "thirst", label: "💧 Khát", color: "#3b82f6" },
    { key: "energy", label: "⚡ Năng lượng", color: "#a855f7" },
  ] as const;
  const hud = element("hud");
  const overlay = element("over");
  const result = element("over-text");
  element("restart").addEventListener("click", onRestart);

  hud.insertAdjacentHTML(
    "afterbegin",
    stats
      .map(
        ({ key, label, color }) => `
    <div class="stat">
      <div class="lbl"><span>${label}</span><span id="v-${key}"></span></div>
      <div class="bar"><div class="fill" id="f-${key}" style="background:${color}"></div></div>
    </div>`,
      )
      .join("") +
      '<div id="side"><span id="time"></span><br><span id="resources"></span> &nbsp; <span id="items"></span></div>',
  );

  const bars = stats.map(({ key }) => ({
    key,
    value: element("v-" + key),
    fill: element("f-" + key),
  }));
  const time = element("time");
  const items = element("items");

  const pad = (value: number) => String(Math.floor(value)).padStart(2, "0");

  return function updateUI(game: Game) {
    const { player, world, hour } = game;
    for (const { key, value, fill } of bars) {
      value.textContent = String(Math.round(player[key]));
      fill.style.width = (player[key] / Config.maxStat) * 100 + "%";
    }

    const nearest = world.nearestFire(player, false) ?? world.camp;
    const fuel = nearest.fuel > 0 ? Math.ceil(nearest.fuel) + "h" : "tắt";
    time.textContent = `${game.isNight ? "🌙" : "☀️"} Ngày ${game.day}, ${pad(hour)}:${pad((hour % 1) * 60)}`;
    items.textContent = world.cave ? "⛏ " + player.inventory.count("iron") : `🔥 ${fuel}`;
    items.title = world.cave ? "Quặng sắt trong túi" : "Nhiên liệu còn lại ở lửa trại gần nhất";

    if (game.dead) result.textContent = `Bạn đã sống sót ${game.day} ngày.`;
    overlay.style.display = game.dead ? "flex" : "none";
  };
}
