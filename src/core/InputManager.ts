import type { Movement } from "../features/player/PlayerController";

interface KeyBindings {
  isMenuOpen?: () => boolean;
  onEscape?: () => void;
  onSkills?: () => void;
  onRaft?: () => void;
  onJourney?: () => void;
  onInteract: () => void;
  onEat: () => void;
  onRestart: () => void;
  onToggleMap: () => void;
  isPaused: () => boolean;
  isBuilding: () => boolean;
  onToggleBuild: () => void;
  onSelectBuild: (index: number) => void;
  isGuideOpen: () => boolean;
  onToggleGuide: () => void;
  onToggleBag: (craft: boolean) => void;
  onSelect: (index: number) => void;
  onUse: () => void;
  onAttack: () => void;
  onDodge: () => void;
}

export function bindKeyboard({
  isMenuOpen,
  onEscape,
  onSkills,
  onRaft,
  onJourney,
  onInteract,
  onEat,
  onRestart,
  onToggleMap,
  isPaused,
  isBuilding,
  onToggleBuild,
  onSelectBuild,
  isGuideOpen,
  onToggleGuide,
  onToggleBag,
  onSelect,
  onUse,
  onAttack,
  onDodge,
}: KeyBindings) {
  const keys = new Set<string>();
  const preventScroll = new Set(["arrowup", "arrowdown", "arrowleft", "arrowright", " "]);

  window.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (isMenuOpen?.()) {
      keys.clear();
      if (key === "escape") {
        event.preventDefault();
        if (!event.repeat) onEscape?.();
      }
      return;
    }
    if (key === "p" && !isPaused() && onSkills) {
      keys.clear();
      if (!event.repeat) onSkills();
      return;
    }
    if (key === "n" && !isPaused() && onJourney) {
      keys.clear();
      if (!event.repeat) onJourney();
      return;
    }
    if (key === "escape" && !isPaused() && !isBuilding() && onEscape) {
      keys.clear();
      event.preventDefault();
      if (!event.repeat) onEscape();
      return;
    }
    if (key === "h" || (key === "escape" && isGuideOpen())) {
      event.preventDefault();
      if (!event.repeat && (!isPaused() || isGuideOpen())) {
        keys.clear();
        onToggleGuide();
      }
      return;
    }
    if (isGuideOpen()) return;
    if (key === "i" || key === "c" || (isPaused() && key === "escape")) {
      event.preventDefault();
      if (!event.repeat) {
        keys.clear();
        onToggleBag(key === "c");
      }
      return;
    }
    if (!isPaused()) {
      if (key === "b" || (key === "escape" && isBuilding())) {
        event.preventDefault();
        if (!event.repeat) onToggleBuild();
        return;
      }
      if (isBuilding()) {
        if (key === "tab" || key === "u") {
          event.preventDefault();
          if (!event.repeat) onSelectBuild(key === "tab" ? -2 : -3);
          return;
        }
        if (key === "x" || /^[1-9]$/.test(key)) {
          if (!event.repeat) onSelectBuild(key === "x" ? -1 : Number(key) - 1);
          return;
        }
        if (key === "j" || key === "k" || key === "m") return;
      }
    }
    if (/^[1-9]$/.test(key)) {
      if (!event.repeat) onSelect(Number(key) - 1);
      return;
    }
    if (isPaused()) return;
    if (key === " " && event.target instanceof HTMLButtonElement) return;
    if (preventScroll.has(key)) event.preventDefault();
    if (keys.has(key)) return;
    keys.add(key);
    if (key === "e" || key === " ") onInteract();
    else if (key === "v") onRaft?.();
    else if (key === "j") onAttack();
    else if (key === "k") onDodge();
    else if (key === "f") onUse();
    else if (key === "q") onEat();
    else if (key === "r") onRestart();
    else if (key === "m") onToggleMap();
  });
  window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
  // Mở hộp thoại bằng chuột cũng cần xóa các phím di chuyển đang giữ.
  window.addEventListener("focusin", (event) => {
    if (event.target instanceof Element && event.target.closest("dialog")) keys.clear();
  });
  window.addEventListener("blur", () => keys.clear());

  return function readMovement(): Movement {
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
