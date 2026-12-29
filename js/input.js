"use strict";

function bindKeyboard({
  onInteract,
  onEat,
  onRestart,
  onToggleMap,
  isPaused,
  onToggleBag,
  onSelect,
  onUse,
}) {
  const keys = new Set();
  const preventScroll = new Set(["arrowup", "arrowdown", "arrowleft", "arrowright", " "]);

  window.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key === "i" || key === "c" || (isPaused() && key === "escape")) {
      event.preventDefault();
      if (!event.repeat) {
        keys.clear();
        onToggleBag(key === "c");
      }
      return;
    }
    if (/^[1-9]$/.test(key)) {
      if (!event.repeat) onSelect(Number(key) - 1);
      return;
    }
    if (isPaused()) return;
    if (key === " " && event.target.tagName === "BUTTON") return;
    if (preventScroll.has(key)) event.preventDefault();
    if (keys.has(key)) return;
    keys.add(key);
    if (key === "e" || key === " ") onInteract();
    else if (key === "f") onUse();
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
