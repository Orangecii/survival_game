import { quests } from "../../features/progress/Progress";
import { modeIds, modes, type Mode } from "../../data/modes";
import type { Game } from "../../core/Game";
import { decodeGame, encodeGame, maxSaveBytes, saveInfo } from "../../features/save/SaveGame";
import { button, clickedButton, dialog, element } from "../dom";
import {
  places,
  prefix,
  readSlot,
  newest,
  SaveLibrary,
  type Preferences,
  type Place,
} from "./SaveLibrary";
import "./menu.css";

const labels = {
  sfx: ["Hiệu ứng âm thanh", "Bước chân, dụng cụ, mưa và tiếng sói."],
  music: ["Nhạc nền", "Giai điệu thay đổi theo ngày và đêm."],
  map: ["Bản đồ nhỏ", "Hiện vị trí và các mốc trên đảo. Phím M để đổi nhanh."],
  tracker: ["Theo dõi nhiệm vụ", "Hiển thị mục tiêu hiện tại trên màn hình."],
  weather: ["Hiệu ứng thời tiết", "Hiện mưa, lớp sương và ánh nắng trên đảo."],
  autosave: ["Tự động lưu", "Mỗi 30 giây chơi và khi bạn rời trang."],
};
function action(id: string, label: string, primary = false) {
  return `<button id="${id}" class="${primary ? "primary" : ""}">${label}</button>`;
}
function download(raw: string) {
  const { seed, day } = saveInfo(raw);
  const a = document.createElement("a");
  const url = URL.createObjectURL(new Blob([raw], { type: "application/json" }));
  a.href = url;
  a.download = `dao-${seed}-ngay-${day}.json`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
type Page = "mode" | "home" | "pause" | "settings" | "saves" | "confirm" | "victory";
export function createMenu(getGame: () => Game, begin: (game?: Game, mode?: Mode) => void) {
  const panel = dialog("menu"),
    body = element("menu-body"),
    note = element("menu-note");
  const picker = element("save-file");
  if (!(picker instanceof HTMLInputElement)) throw Error("Thiếu nút nhập tệp.");
  const library = new SaveLibrary();
  const options = library.options;
  let page: Page = "home";
  let playing = false,
    won = false;
  let previous: Page = "home",
    accept: () => void;
  let mode: Mode = "normal";
  function chooseMode() {
    show(
      "mode",
      "Chọn chế độ",
      `<div class="menu-stack">${modeIds.map((id) => action("mode-" + id, modes[id].name + "<small>" + modes[id].info + "</small>", id === "normal")).join("")}${action("back", "Quay lại")}</div>`,
    );
  }
  function start(raw?: string) {
    try {
      const loaded = raw ? decodeGame(raw, getGame().discoveries) : undefined;
      begin(loaded, mode);
      playing = true;
      won = getGame().progress.won;
      library.seconds = 0;
      close();
    } catch {
      note.textContent = "Bản lưu không hợp lệ. Hãy thử ô khác hoặc tệp khác.";
    }
  }
  function close() {
    panel.close();
    getGame().paused = false;
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }
  function show(next: Page, title: string, html: string) {
    page = next;
    getGame().paused = true;
    panel.dataset.page = page;
    note.textContent = "";
    body.innerHTML = `<h1 id="menu-title">${title}</h1>${html}`;
    if (!panel.open) panel.showModal();
    panel.scrollTop = 0;
    body
      .querySelector<HTMLButtonElement>(
        page === "mode" ? "#mode-normal" : ".primary:enabled,button:enabled",
      )
      ?.focus({ preventScroll: true });
  }
  function confirmChoice(title: string, description: string, label: string, fn: () => void) {
    previous = page;
    accept = fn;
    show(
      "confirm",
      title,
      `<p>${description}</p><div class="menu-actions">${action("cancel-choice", "Quay lại")}${action("accept-choice", label, true)}</div>`,
    );
  }
  function home() {
    playing = false;
    const latest = newest();
    show(
      "home",
      "Đảo <span>sinh tồn</span>",
      `
     <div class="menu-stack">
     ${latest ? action("play-continue", `Tiếp tục <small>${modes[latest.mode].name} · Ngày ${latest.day} · Đảo ${latest.seed}</small>`, true) : ""}
     ${action("play-new", "Chơi mới", !latest)}
     ${action("open-saves", "Tải game")}
     ${action("settings", "Cài đặt")}
     </div>`,
    );
  }
  function pause() {
    if (!playing || (!panel.open && getGame().paused)) return;
    const game = getGame();
    show(
      "pause",
      game.dead ? "Ván đã kết thúc" : "Tạm dừng",
      `
   <p>${game.rules.name} · Ngày ${game.day} · Đảo ${game.world.seed} · ${game.progress.done.size}/${quests.length} nhiệm vụ</p>
   <div class="menu-stack">
    ${game.dead ? action("play-new", "Chơi lại", true) : action("resume", "Tiếp tục", true)}
    ${action("open-saves", game.dead ? "Tải game" : "Lưu và tải game")}
    ${action("settings", "Cài đặt")}
    ${action("return-home", "Về menu chính")}
   </div>`,
    );
  }
  function settings() {
    const rows = (Object.keys(labels) as (keyof Preferences)[])
      .map(
        (k) =>
          `<label class="setting"><span>${labels[k][0]}<small>${labels[k][1]}</small></span>
     <input type="checkbox" id="setting-${k}" data-pref="${k}" ${options[k] ? "checked" : ""}></label>`,
      )
      .join("");
    show("settings", "Cài đặt", rows + action("back", "Quay lại"));
  }
  function saves() {
    const canSave = playing && !getGame().dead;
    const rows = places
      .map((place) => {
        const slot = readSlot(place);
        const current = slot.status === "ok";
        const detail = current
          ? `${modes[slot.mode].name} · Ngày ${slot.day} · Đảo ${slot.seed}<small>${new Date(slot.savedAt).toLocaleString("vi-VN")}</small>`
          : slot.status === "empty"
            ? "Ô trống"
            : "Không đọc được ô lưu";
        return `<article class="save-row"><div><b>${place === "auto" ? "Tự động" : "Ô " + place}</b><div>${detail}</div></div>
       <div class="slot-actions">
       ${place !== "auto" && canSave ? action("save-" + place, "Lưu") : ""}
       ${current ? action("load-" + place, "Tải", true) + action("export-" + place, "Xuất") : ""}
       </div></article>`;
      })
      .join("");
    show(
      "saves",
      canSave ? "Lưu và tải game" : "Tải game",
      rows +
        `<div class="menu-actions">${action("back", "Quay lại")}${action("import-file", "Nhập tệp")}${canSave ? action("export-current", "Xuất ván này") : ""}</div>`,
    );
  }
  function back() {
    if (page === "home") return;
    if (page === "confirm") {
      if (previous === "mode") return chooseMode();
      if (previous === "saves") return saves();
      if (previous === "home") return home();
      return pause();
    }
    if (page === "pause" || page === "victory") return close();
    if (playing) pause();
    else home();
  }
  function requestLoad(raw: string, imported = false) {
    const { day, seed, mode: savedMode } = saveInfo(raw);
    if (imported || (playing && !getGame().dead)) {
      confirmChoice(
        "Mở bản lưu?",
        `${modes[savedMode].name} · Ngày ${day} · Đảo ${seed}. ${playing ? "Tiến trình chưa lưu sẽ mất. " : ""}Các ô thủ công vẫn được giữ.${imported ? " Vào menu lưu để giữ tệp này trong một ô." : ""}`,
        "Vào đảo",
        () => start(raw),
      );
    } else start(raw);
  }
  function write(place: Place) {
    try {
      library.save(getGame(), place);
      saves();
      note.textContent = "Đã lưu vào ô " + place + ".";
    } catch {
      note.textContent = "Không ghi được vào trình duyệt. Hãy chọn Xuất ván này.";
    }
  }
  function changePreference(key: keyof Preferences, value: boolean) {
    options[key] = value;
    try {
      localStorage.setItem(prefix + "settings", JSON.stringify(options));
    } catch {
      if (panel.open) note.textContent = "Cài đặt chỉ có hiệu lực khi trang còn mở.";
    }
  }
  panel.addEventListener("change", (e) => {
    const input = e.target;
    if (input instanceof HTMLInputElement && input.dataset.pref)
      changePreference(input.dataset.pref as keyof Preferences, input.checked);
  });
  picker.addEventListener("change", async () => {
    const file = picker.files?.[0];
    picker.value = "";
    if (!file) return;
    try {
      if (file.size > maxSaveBytes) throw Error();
      const raw = await file.text();
      if (!panel.open || page !== "saves") return;
      decodeGame(raw);
      requestLoad(raw, true);
    } catch {
      note.textContent = "Tệp hỏng, quá lớn hoặc khác phiên bản. Các ô lưu vẫn nguyên vẹn.";
    }
  });
  body.addEventListener("click", (event) => {
    const id = clickedButton(event)?.id;
    if (!id) return;
    const chosen = modeIds.find((k) => "mode-" + k === id);
    if (chosen) {
      mode = chosen;
      if (readSlot("auto").status === "ok" && options.autosave)
        return confirmChoice(
          "Chơi ván mới?",
          "Lần tự lưu tiếp theo sẽ thay thế ô tự động. Các ô thủ công vẫn được giữ.",
          "Chơi mới",
          () => start(),
        );
      return start();
    }
    switch (id) {
      case "play-new":
        return chooseMode();
      case "play-continue": {
        const slot = newest();
        if (slot) start(slot.raw);
        else saves();
        return;
      }
      case "open-saves":
        return saves();
      case "settings":
        return settings();
      case "back":
      case "cancel-choice":
        return back();
      case "resume":
        return close();
      case "accept-choice":
        return accept();
      case "import-file":
        return picker.click();
      case "export-current":
        try {
          download(encodeGame(getGame()));
        } catch {
          note.textContent = "Không xuất được ván hiện tại.";
        }
        return;
      case "return-home":
        if (getGame().dead || library.tick(getGame(), 0, true)) return home();
        return confirmChoice(
          "Về menu chính?",
          "Tiến trình chưa lưu sẽ mất. Bạn có thể quay lại để lưu thủ công hoặc xuất tệp.",
          "Về menu",
          home,
        );
    }
    const [command, place] = id.split("-");
    if (!places.some((p) => p === place)) return;
    const slot = readSlot(place as Place);
    if (command === "save" && slot.place !== "auto") {
      if (slot.status === "empty") write(slot.place);
      else
        confirmChoice(
          "Ghi đè ô " + place + "?",
          "Bản lưu cũ trong ô này sẽ được thay thế.",
          "Ghi đè",
          () => write(slot.place),
        );
    }
    if (slot.status === "ok") {
      if (command === "load") requestLoad(slot.raw);
      if (command === "export") download(slot.raw);
    }
  });
  panel.addEventListener("cancel", (e) => {
    e.preventDefault();
    back();
  });
  button("open-menu").addEventListener("click", pause);
  const flush = () => {
    if (playing) library.tick(getGame(), 0, true);
  };
  window.addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      flush();
      if (playing && !getGame().paused && !getGame().dead) pause();
    }
  });
  function update(seconds: number) {
    if (!playing || getGame().paused) return;
    library.tick(getGame(), seconds);
    if (!won && getGame().progress.won) {
      won = true;
      flush();
      show(
        "victory",
        getGame().voyage.ending ? "Ba hòn đảo, một đường về" : "Đã có hồi âm!",
        `<p>${getGame().voyage.ending ? "La bàn mở lối qua màn sương. Mai, An và Lâm cùng bạn lên tàu về nhà." : "Đội cứu hộ nhìn thấy ánh đèn trên đảo."} Bạn đã hoàn thành cả ${quests.length} nhiệm vụ vào ngày thứ ${getGame().day}.</p>
     <div class="menu-stack">${action("resume", "Tiếp tục trên đảo", true)}${action("open-saves", "Lưu và tải game")}</div>`,
      );
    }
  }
  home();
  return {
    options,
    update,
    pause,
    back,
    isOpen: () => panel.open,
    toggleMap: () => changePreference("map", !options.map),
    reset: () => {
      won = false;
      library.seconds = 0;
    },
  };
}
