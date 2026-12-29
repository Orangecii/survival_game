"use strict";

function bindKeyboard({ onInteract, onEat, onRestart, onToggleMap }) {
  const keys = new Set();
  const preventScroll = new Set(["arrowup", "arrowdown", "arrowleft", "arrowright", " "]);

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (preventScroll.has(key)) event.preventDefault();
    if (keys.has(key)) return;
    keys.add(key);
    if (key === "e" || key === " ") onInteract();
    else if (key === "q") onEat();
    else if (key === "r") onRestart();
    else if (key === "m") onToggleMap();
  });
  window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
  window.addEventListener("blur", () => keys.clear());

  return function readMovement() {
    const right = keys.has("d") || keys.has("arrowright");
    const left = keys.has("a") || keys.has("arrowleft");
    const up = keys.has("w") || keys.has("arrowup");
    const down = keys.has("s") || keys.has("arrowdown");
    return {
      x: Number(right) - Number(left),
      y: Number(down) - Number(up),
      sprint: keys.has("shift"),
    };
  };
}
