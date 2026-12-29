"use strict";

function createUI(onRestart) {
  const stats = [
    { key: "hp", label: "❤️ Máu", color: "#e5484d" },
    { key: "hunger", label: "🍖 Đói", color: "#f5a524" },
    { key: "thirst", label: "💧 Khát", color: "#3b82f6" },
    { key: "energy", label: "⚡ Năng lượng", color: "#a855f7" },
  ];
  const hud = document.getElementById("hud");
  const overlay = document.getElementById("over");
  const result = document.getElementById("over-text");
  document.getElementById("restart").addEventListener("click", onRestart);

  hud.innerHTML =
    stats
      .map(
        ({ key, label, color }) => `
    <div class="stat">
      <div class="lbl"><span>${label}</span><span id="v-${key}"></span></div>
      <div class="bar"><div class="fill" id="f-${key}" style="background:${color}"></div></div>
    </div>`,
      )
      .join("") + '<div id="side"><span id="time"></span><br><span id="items"></span></div>';

  const bars = stats.map(({ key }) => ({
    key,
    value: document.getElementById("v-" + key),
    fill: document.getElementById("f-" + key),
  }));
  const time = document.getElementById("time");
  const items = document.getElementById("items");
  const pad = (value) => String(Math.floor(value)).padStart(2, "0");

  return function updateUI(game) {
    const { player, world, hour } = game;
    for (const { key, value, fill } of bars) {
      value.textContent = Math.round(player[key]);
      fill.style.width = (player[key] / Config.maxStat) * 100 + "%";
    }

    const fuel = world.fireLit ? Math.ceil(world.fuel) + "h" : "tắt";
    time.textContent = `${game.isNight ? "🌙" : "☀️"} Ngày ${game.day}, ${pad(hour)}:${pad((hour % 1) * 60)}`;
    items.textContent = `🍓 ${player.food} \u00a0 🪵 ${player.wood} \u00a0 🔥 ${fuel}`;

    if (game.dead) result.textContent = `Bạn đã sống sót ${game.day} ngày.`;
    overlay.style.display = game.dead ? "flex" : "none";
  };
}
