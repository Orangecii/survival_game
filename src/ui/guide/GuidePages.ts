import { branches, levelCost, talents } from "../../features/skills/Skills";
import { islands, treasures } from "../../world/Islands";
import { quests, badgeIds, badges } from "../../features/progress/Progress";
import type { Game } from "../../core/Game";
import {
  animalNotes,
  animalClues,
  itemClues,
  controls,
  dodgeTip,
  notes,
  type ChapterId,
} from "../../data/guide";
import { Buildings, buildingKinds } from "../../data/buildings";
import { buildCost, buildingIcon } from "../../features/building/ui/BuildingUI";
import { itemIds, animalKinds } from "../../features/discovery/Discoveries";
import { itemEntries, Items } from "../../data/items";
import { recipeIds } from "../../data/recipes";
import { Crafting } from "../../features/crafting/CraftingSystem";
import { createAnimal } from "../../features/enemies/Animal";
import { drawAnimal } from "../../features/enemies/ui/AnimalRenderer";
import { itemIcon } from "../../features/inventory/ui/ItemIcon";
import { context2D } from "../../rendering/canvas";

function tip(text: string) {
  return `<p class="guide-tip">${itemIcon("torch")}<span>${text}</span></p>`;
}

function controlsPage() {
  const rows = controls.map(([binding, action]) => {
    const keys = binding
      .split(" / ")
      .map((key) => `<kbd>${key}</kbd>`)
      .join(" / ");
    return `<div><dt>${keys}</dt><dd>${action}</dd></div>`;
  });
  return (
    `<dl class="guide-controls">${rows.join("")}</dl>` +
    tip("Trước khi trời tối lúc 20 giờ, hãy kiếm gỗ và thêm củi vào lửa trại để xua sói.")
  );
}

function notesPage(id: keyof typeof notes) {
  const rows = notes[id].map(({ icon, title, text }) => {
    const art =
      icon === "water"
        ? '<svg viewBox="0 0 32 32" class="item-icon" aria-hidden="true"><path fill="#58b4ef" stroke="#162328" stroke-width="1.6" d="M16 2Q5 15 5 20a11 11 0 0 0 22 0Q27 15 16 2"/><path fill="none" stroke="#bdeaff" stroke-width="3" stroke-linecap="round" d="M10 21q0 3 4 4"/></svg>'
        : itemIcon(icon);
    return `<article>${art}<div><h4>${title}</h4><p>${text}</p></div></article>`;
  });
  return `<div class="guide-notes">${rows.join("")}</div>` + (id === "combat" ? tip(dodgeTip) : "");
}

function recipesPage(game: Game) {
  const rows = recipeIds.map((id) => {
    const cost = itemEntries(Crafting.cost(id, game))
      .map(([item, n]) => `${n} ${Items[item].name.toLowerCase()}`)
      .join(" · ");
    return `<article title="${Crafting.description(id)}">${itemIcon(id)}
      <div><h4>${Crafting.name(id)}</h4><p>${cost || "Miễn phí"}</p></div></article>`;
  });
  return (
    `<div class="guide-recipes">${rows.join("")}</div>` +
    tip("Đóng sổ và nhấn C để chế tạo. Đốn hết một cây rồi nhặt đá cạnh trại là đủ làm giáo.")
  );
}

function progress(count: number, total: number) {
  return `<div class="discovery-progress"><span>Đã khám phá <b>${count} / ${total}</b></span><progress max="${total}" value="${count}" aria-label="Tiến độ khám phá"></progress></div>`;
}

function itemsPage(page: HTMLElement, game: Game) {
  const known = game.discoveries.items;
  page.innerHTML = progress(known.size, itemIds.length);
  const grid = document.createElement("div");
  grid.className = "field-items";
  const detail = document.createElement("article");
  detail.className = "field-detail";
  detail.setAttribute("aria-live", "polite");
  const buttons = itemIds.map((id, index) => {
    const entry = document.createElement("button");
    const found = known.has(id);
    const title = found ? Items[id].name : "Chưa tìm thấy";
    entry.innerHTML = itemIcon(id);
    entry.classList.toggle("undiscovered", !found);
    entry.title = title;
    entry.setAttribute("aria-label", found ? title : `Vật phẩm ${index + 1} chưa tìm thấy`);
    entry.addEventListener("click", () => select(index));
    grid.append(entry);
    return entry;
  });
  function select(index: number) {
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(index === i)));
    const id = itemIds[index],
      item = Items[id];
    const found = known.has(id);
    const stats = item.durability ? `Độ bền ${item.durability}` : `Tối đa ${item.stack} mỗi ô`;
    detail.innerHTML = `<span class="${found ? "" : "undiscovered"}">${itemIcon(id)}</span><div>
      <h4>${found ? item.name : "Chưa tìm thấy"}</h4>
      <p>${found ? item.info : itemClues[id]}</p>
      <small>${found ? stats + " · Trong túi " + game.player.inventory.count(id) : "Nhặt hoặc chế tạo để mở mục này."}</small>
      </div>`;
  }
  page.append(grid, detail);
  const last = Array.from(known).at(-1);
  select(last ? itemIds.indexOf(last) : 0);
}

function buildingPage(page: HTMLElement, game: Game) {
  const list = document.createElement("div");
  list.className = "guide-buildings";
  buildingKinds.forEach((kind, index) => {
    const entry = document.createElement("article");
    const { name, cost, info } = Buildings[kind];
    entry.innerHTML = `<div><h4><kbd>${index < 7 ? index + 1 : "Tab " + (index - 6)}</kbd> ${name} <span class="build-cost">${buildCost(cost, game)}</span></h4><p>${info}</p></div>`;
    entry.prepend(buildingIcon(kind));
    list.append(entry);
  });
  page.append(list);
  page.insertAdjacentHTML(
    "beforeend",
    tip(
      "B để xây, Tab đổi trang, chọn số và nhấn E hoặc nhấp. U nâng cấp hoặc sửa với 2 gỗ và 2 đá. X tháo đồ đạc, mái rồi sàn. Sói đỏ phá tường và cổng từ đêm 2. Mỗi 7 đêm có 3 đợt trăng máu. Hạ hết để nhận ngọc và tinh thể.",
    ),
  );
}

function animalsPage(page: HTMLElement, game: Game) {
  const known = game.discoveries.animals;
  page.innerHTML = progress(known.size, animalKinds.length);
  const list = document.createElement("div");
  list.className = "guide-animals";
  for (const kind of animalKinds) {
    const animal = createAnimal(kind, 28, 30, game.day);
    const entry = document.createElement("article");
    const portrait = document.createElement("canvas");
    portrait.width = 168;
    portrait.height = 144;
    portrait.setAttribute("aria-hidden", "true");
    const ctx = context2D(portrait);
    ctx.scale(3, 3);
    drawAnimal(ctx, animal);
    const loot = itemEntries(animal.loot)
      .map(([id, count]) => `${itemIcon(id)} ${count} ${Items[id].name.toLowerCase()}`)
      .join("");
    if (!known.has(kind)) {
      portrait.className = "undiscovered";
      entry.innerHTML = `<div><h4>Chưa bắt gặp</h4><p>${animalClues[kind]}</p></div>`;
    } else
      entry.innerHTML = `<div><h4>${animal.name} <small>${animal.maxHp} máu · ${animal.attack} sát thương</small></h4>
      <p>${animalNotes[kind]}</p><div class="guide-loot">${loot}</div></div>`;
    entry.prepend(portrait);
    list.append(entry);
  }
  page.append(list);
}

function skillPage(page: HTMLElement, g: Game) {
  const s = g.skills;
  const max = s.level > talents.length;
  page.innerHTML =
    `<div class="discovery-progress">Cấp ${s.level} · ${max ? "Tối đa" : (s.xp % levelCost) + " / " + levelCost + " XP"} · ${s.points} điểm
 <progress value="${max ? levelCost : s.xp % levelCost}" max="${levelCost}"></progress></div>
 <div class="skill-columns">${branches.map((b) => `<div><h4>${b.title}</h4>${b.nodes.map(([key, name, text]) => `<button data-learn="${key}" class="${s.has(key) ? "learned" : ""}" ${s.canLearn(key) && !g.dead ? "" : "disabled"}><strong>${s.has(key) ? "✓ " : s.canLearn(key) ? "+ " : ""}${name}</strong>${text}</button>`).join("")}</div>`).join("")}</div>` +
    tip(
      "Thu thập, chế tạo, săn thú và khám phá để nhận XP. Mỗi cấp cho một điểm. Học từ trên xuống trong từng nhánh.",
    );
  for (const id of talents)
    page.querySelector(`[data-learn="${id}"]`)?.addEventListener("click", () => {
      if (s.learn(id)) skillPage(page, g);
    });
}
function seaPage(g: Game) {
  const v = g.voyage;
  return `<div class="guide-notes"><article>${itemIcon("rod")}<div><h4>Câu cá ven bờ</h4><p>Chế cần hoặc lưới bằng C, cầm trên tay và nhấn E hướng xuống nước. Khi phao giật, nhấn E trong 2,5 giây. Lưới thu sau 4 giờ.</p></div></article>
 <article>${itemIcon("raft")}<div><h4>Kho báu · ${v.found.length}/${treasures.length}</h4><p>V để dùng bè, đi xuống nước bằng WASD. Nhấn E ở dấu trắng để lặn. Lên hẳn bờ và nhấn V để cất bè. Dấu cam báo cháy rừng hoặc đồ trôi, dùng E để xử lý. Trú bão dưới mái.</p></div></article>
 <article>${itemIcon("relic")}<div><h4>Nhật ký · ${v.fragments.length}/3 mảnh bản đồ</h4><p>Đến phế tích màu tím, nhấn E đọc nhật ký hoặc gặp người bên cạnh để đổi hàng. Gom đủ ba mảnh và tìm cửa đá ở phía đông hang.</p></div></article>
 ${islands.map((i, id) => `<article>${itemIcon(v.fragments.includes(id) ? "pearl" : "pack")}<div><h4>${i.name} · ${["Tây bắc", "Đông bắc", "Đông nam"][id]}</h4><p>${v.fragments.includes(id) ? i.journal : "Chưa tìm thấy nhật ký của " + i.resident + "."}</p></div></article>`).join("")}</div>`;
}
export function renderPage(
  page: HTMLElement,
  id: ChapterId,
  game: Game,
  drawMap: (surface: HTMLCanvasElement) => void,
) {
  switch (id) {
    case "skills":
      skillPage(page, game);
      break;
    case "sea":
      page.innerHTML = seaPage(game);
      break;
    case "journey": {
      const { done } = game.progress;
      const earned = game.discoveries.badges;
      page.innerHTML = `<div class="discovery-progress">Nhiệm vụ · ${done.size} / ${quests.length}<progress value="${done.size}" max="${quests.length}" aria-label="Nhiệm vụ"></progress></div>
      <div class="guide-notes">${quests.map((q) => `<article class="${done.has(q.id) ? "quest-done" : ""}">${itemIcon(q.icon)}<div><h4>${done.has(q.id) ? "✓ " : ""}${q.title}</h4><p>${q.hint}</p></div></article>`).join("")}</div>
      <h3>Thành tựu · ${earned.size} / ${badgeIds.length}</h3>
      <div class="badge-list">${badgeIds.map((id) => `<span class="${earned.has(id) ? "unlocked" : ""}">${earned.has(id) ? "★" : "☆"} ${badges[id]}</span>`).join("")}</div>`;
      break;
    }
    case "controls":
      page.innerHTML = controlsPage();
      break;
    case "survival":
    case "inventory":
    case "tips":
    case "combat":
      page.innerHTML = notesPage(id);
      break;
    case "crafting":
      page.innerHTML = recipesPage(game);
      break;
    case "animals":
      animalsPage(page, game);
      break;
    case "items":
      itemsPage(page, game);
      break;
    case "building":
      buildingPage(page, game);
      break;
    case "map": {
      const map = document.createElement("canvas");
      map.setAttribute("aria-label", "Đảo hiện tại và vị trí của bạn");
      drawMap(map);
      const legend = document.createElement("div");
      legend.className = "guide-map";
      legend.innerHTML = `<div>
        <h4>${game.world.cave ? "Hang tinh thể" : "Đảo của bạn"}</h4>
        <p>Nhấn M khi chơi để ẩn hoặc hiện bản đồ nhỏ.</p>
        <ul>
          <li><i></i>Vị trí của bạn</li>
        <li><i style="background:#e4a4ff"></i>${game.world.cave ? "Cửa đá" : "Phế tích · Xanh khi đã đọc"}</li>
        ${game.world.cave ? "" : '<li><i style="background:#fff7db"></i>Điểm lặn</li><li><i style="background:#ff7132"></i>Sự kiện</li>'}
          <li><i></i>${game.world.cave ? "Lối ra ở phía tây" : "Trại ban đầu"}</li>
          <li><i></i>Vùng đang nhìn thấy</li>
          <li><i></i>${game.world.cave ? "Vỉa quặng" : "Công trình mới"}</li>
          <li><i></i>${game.world.cave ? "Tinh thể" : "Lối vào hang phía đông"}</li>
        </ul></div>`;
      legend.prepend(map);
      page.append(legend);
      page.insertAdjacentHTML(
        "beforeend",
        tip(
          `Để chơi lại đảo này, thêm <code>?seed=${game.world.seed}</code> vào cuối địa chỉ game rồi mở lại. Địa hình sẽ giống nhau, vị trí thú có thể thay đổi.`,
        ),
      );
      break;
    }
  }
}
