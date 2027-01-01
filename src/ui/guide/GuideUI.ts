import type { Game } from "../../core/Game";
import { chapters, type ChapterId } from "../../data/guide";
import type { DiscoveryPage } from "../../features/discovery/Discoveries";
import { button, dialog, element } from "../dom";
import { renderPage } from "./GuidePages";
import "./guide.css";

const tabIcons: Record<ChapterId, string> = {
  skills: "M12 2L15 9L22 9L17 14L19 22L12 18L5 22L7 14L2 9L9 9Z",
  sea: "M3 15H21L18 20H6ZM12 2V14M12 2L20 12H12M9 5L4 12H9Z",
  journey: "M5 22V3m0 1c6-5 8 5 15 0v10c-7 5-9-5-15 0",
  items: "m12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10M8 5l9 5",
  building: "M2 20 12 4l10 16H2Zm5 0 5-9 5 9M9 2l3 2 3-2",
  tips: "M9 18h6m-5 3h4M8 15c0-2-3-3-3-7a7 7 0 0 1 14 0c0 4-3 5-3 7Z",
  controls: "M7 6h10q3 0 4 6l1 5q0 5-6-1H8q-6 6-6 1l1-5q1-6 4-6Z M6 11h4m-2-2v4m7-1h.4M18 10h.4",
  survival: "M12 21 3.5 12C-2 4 7 0 12 7c5-7 14-3 8.5 5Z M5 12h4l2-3 2 6 2-3h4",
  inventory: "M9 6V4q0-3 6-1v3 M8 6h8q4 0 4 6v7q0 2-2 2H6q-2 0-2-2v-7q0-6 4-6ZM8 21v-7h8v7M9 10h6",
  crafting: "M14 10 4 20l-2-2L12 8M9 5l3-3 8 8-3 3zM16 12l2 2 4-4-2-2",
  combat:
    "m3 3 4 1 12 12-3 3L4 7z M14 20l6-6m-2 4 3 3M14 8l4-4 3-1-1 4-4 4M9 14l-4 4m-1-4 6 6m-4-2-3 3",
  animals:
    "M8 13c3-5 5-5 8 0 6 6 2 9-4 7-6 2-10-1-4-7ZM6 10a2 2.5 0 1 0-4 0 2 2.5 0 1 0 4 0M11 5a2 2.5 0 1 0-4 0 2 2.5 0 1 0 4 0M17 5a2 2.5 0 1 0-4 0 2 2.5 0 1 0 4 0M22 10a2 2.5 0 1 0-4 0 2 2.5 0 1 0 4 0",
  map: "M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3ZM9 3v15m6-12v15",
};

function bindSeedCopy() {
  const seed = element("seed");
  const feedback = element("copy-feedback");
  let timeout: number;
  button("copy-seed").addEventListener("click", async () => {
    const code = seed.textContent;
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      feedback.textContent = "Đã sao chép";
    } catch {
      // Một số trình duyệt giới hạn quyền ghi clipboard khi mở tệp ngoại tuyến.
      const selection = window.getSelection();
      selection?.selectAllChildren(seed);
      feedback.textContent = "Nhấn Ctrl+C hoặc ⌘C để sao chép";
    }
    window.clearTimeout(timeout);
    timeout = window.setTimeout(() => {
      feedback.textContent = "";
    }, 3000);
  });
}

export function createGuideUI(getGame: () => Game, drawMap: (surface: HTMLCanvasElement) => void) {
  const panel = dialog("guide");
  const opener = button("open-guide");
  const tablist = element("guide-tabs");
  const pages = element("guide-pages");
  const narrow = window.matchMedia("(max-width: 700px)");
  let current = 0;
  const unread = new Set<DiscoveryPage>();
  getGame().discoveries.changed.subscribe((id) => {
    unread.add(id);
    opener.classList.add("has-discovery");
    element("guide-tab-" + id).classList.add("has-discovery");
  });

  const tabs = chapters.map(({ id, title }, index) => {
    const tab = document.createElement("button");
    tab.id = "guide-tab-" + id;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", "guide-page-" + id);
    tab.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${tabIcons[id]}"/></svg>${title}`;
    tab.addEventListener("click", () => select(index));
    tablist.append(tab);

    const page = document.createElement("section");
    page.id = "guide-page-" + id;
    page.setAttribute("role", "tabpanel");
    page.setAttribute("aria-labelledby", tab.id);
    page.tabIndex = 0;
    page.hidden = true;
    pages.append(page);
    return { tab, page };
  });

  function select(index: number, focusTab = true) {
    current = (index + tabs.length) % tabs.length;
    tabs.forEach(({ tab, page }, i) => {
      const active = i === current;
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute("aria-selected", String(active));
      page.hidden = !active;
    });
    const { tab, page } = tabs[current];
    const chapter = chapters[current];
    if (chapter.id === "items" || chapter.id === "animals" || chapter.id === "journey") {
      unread.delete(chapter.id);
      tab.classList.remove("has-discovery");
      opener.classList.toggle("has-discovery", unread.size > 0);
    }
    page.innerHTML = `<h3>${chapter.title}</h3>`;
    const content = document.createElement("div");
    page.append(content);
    renderPage(content, chapter.id, getGame(), drawMap);
    page.scrollTop = 0;
    element("guide-page-number").textContent = `${current + 1} / ${tabs.length}`;
    if (focusTab) tab.focus({ preventScroll: true });
    tab.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  function toggle() {
    const game = getGame();
    if (panel.open) {
      const selection = window.getSelection();
      if (selection && element("seed").contains(selection.anchorNode)) selection.removeAllRanges();
      panel.close();
      game.paused = false;
      if (document.activeElement === opener) opener.blur();
      return;
    }
    if (game.paused) return;
    game.paused = true;
    element("guide-status").textContent = game.dead ? "Ván chơi đã kết thúc" : "Đã tạm dừng";
    element("copy-feedback").textContent = "";
    panel.showModal();
    select(current);
  }

  function updateOrientation() {
    tablist.setAttribute("aria-orientation", narrow.matches ? "horizontal" : "vertical");
    if (panel.open) tabs[current].tab.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  updateOrientation();
  narrow.addEventListener("change", updateOrientation);
  tablist.addEventListener("keydown", (event) => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    switch (event.key) {
      case "ArrowUp":
      case "ArrowLeft":
        select(current - 1);
        break;
      case "ArrowDown":
      case "ArrowRight":
        select(current + 1);
        break;
      case "Home":
        select(0);
        break;
      case "End":
        select(tabs.length - 1);
        break;
      default:
        return;
    }
    event.preventDefault();
  });
  button("guide-prev").addEventListener("click", () => select(current - 1, false));
  button("guide-next").addEventListener("click", () => select(current + 1, false));
  opener.addEventListener("click", toggle);
  button("close-guide").addEventListener("click", toggle);
  panel.addEventListener("cancel", (event) => {
    event.preventDefault();
    toggle();
  });
  bindSeedCopy();
  function journey() {
    current = chapters.findIndex((c) => c.id === "journey");
    toggle();
  }
  function skills() {
    current = chapters.findIndex((c) => c.id === "skills");
    toggle();
  }
  return { toggle, journey, skills, isOpen: () => panel.open };
}
