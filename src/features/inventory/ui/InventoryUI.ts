import { InventoryConfig } from "../../../config/inventory.config";
import type { Game } from "../../../core/Game";
import { Items } from "../../../data/items";
import { isRecipe } from "../../../data/recipes";
import { button, clickedButton, element, dialog } from "../../../ui/dom";
import { Crafting } from "../../crafting/CraftingSystem";
import { showRecipes } from "../../crafting/ui/Recipes";
import { Interactions } from "../../survival/Interactions";
import type { Inventory, Slot } from "../Inventory";
import { itemIcon } from "./ItemIcon";
import "./inventory.css";

export function createInventoryUI(initialGame: Game) {
  const panel = dialog("pack");
  const grid = element("bag-slots");
  const hotbar = element("hotbar");
  const recipes = element("recipes");
  const details = element("details");
  const note = element("pack-note");
  const openBag = button("open-bag");
  const openCraft = button("open-craft");
  const close = button("close-bag");
  const chestGrid = element("chest-slots");
  let chest: Inventory | null = null;

  let game = initialGame;
  let bag = game.player.inventory;
  let inspected = 0;
  let dragging: number | null = null;

  function slotButton(slot: Slot | null, index: number, selected: boolean, inBag: boolean) {
    const item = slot && Items[slot.id];
    const title = slot && item ? item.name + " × " + slot.count : "Ô trống";
    const meter =
      slot?.durability && item?.durability
        ? `<span class="wear"><i style="width:${(slot.durability / item.durability) * 100}%"></i></span>`
        : "";
    return `<button class="slot" data-index="${index}" aria-pressed="${selected}"
       draggable="${!!slot && inBag && !chest}" aria-label="Ô ${index + 1}, ${title}" title="${title}">
      ${index < InventoryConfig.hotbar && !(inBag && chest) ? `<span class="key">${index + 1}</span>` : ""}
      ${slot ? itemIcon(slot.id) : ""}
      ${slot && item && item.stack > 1 ? `<b>${slot.count}</b>` : ""}
      ${meter}
    </button>`;
  }

  function showDetails() {
    const slot = bag.slots[inspected];
    if (!slot) {
      details.innerHTML =
        "<strong>Ô trống</strong><p>Chọn một vật phẩm để xem công dụng và cách dùng.</p>";
      return;
    }
    const item = Items[slot.id];
    const count = slot.durability
      ? "Độ bền " + slot.durability + "/" + item.durability
      : slot.count + "/" + item.stack;
    details.innerHTML = `
      <div class="item-summary">${itemIcon(slot.id)}<strong>${item.name}</strong><span>${count}</span></div>
      <p>${item.info}</p>
      <div class="item-actions">
        <button data-action="equip" ${inspected === bag.selected ? "disabled" : ""}>${inspected === bag.selected ? "Đang cầm" : "Cầm tay"}</button>
        ${item.stat ? '<button data-action="use">Dùng</button>' : ""}
        <button data-action="discard">Bỏ 1</button>
      </div>`;
  }

  function render(message = "") {
    const focused =
      document.activeElement instanceof HTMLElement ? document.activeElement.dataset : undefined;
    const occupied = bag.slots.filter(Boolean).length;
    element("capacity").textContent = occupied + " / " + bag.slots.length + " ô";
    const focusedGrid = chestGrid.contains(document.activeElement) ? chestGrid : grid;
    grid.innerHTML = bag.slots
      .map((slot, i) => slotButton(slot, i, !chest && i === inspected, true))
      .join("");
    if (chest) {
      chestGrid.innerHTML = chest.slots.map((slot, i) => slotButton(slot, i, false, true)).join("");
      element("chest-capacity").textContent =
        chest.slots.filter(Boolean).length + " / " + chest.slots.length + " ô";
    } else {
      showDetails();
      showRecipes(recipes, game);
    }
    note.textContent = message;

    // Giữ vị trí điều khiển bằng bàn phím sau khi cập nhật các ô và nút.
    if (focused?.index)
      focusedGrid.querySelectorAll("button")[Number(focused.index)]?.focus({ preventScroll: true });
    if (focused?.action)
      details
        .querySelector<HTMLButtonElement>('[data-action="' + focused.action + '"]')
        ?.focus({ preventScroll: true });
    if (focused?.craft)
      recipes
        .querySelector<HTMLButtonElement>('[data-craft="' + focused.craft + '"]')
        ?.focus({ preventScroll: true });
  }

  function updateHotbar() {
    element("resources").textContent =
      `🍓 ${bag.count("food")}  🪵 ${bag.count("wood")}  🪨 ${bag.count("stone")}`;
    hotbar.innerHTML = bag.slots
      .slice(0, InventoryConfig.hotbar)
      .map((slot, i) => slotButton(slot, i, i === bag.selected, false))
      .join("");
    openBag.disabled = openCraft.disabled = game.dead;
    hotbar.inert = game.dead;
  }

  function toggle(craft = false, storage?: Inventory) {
    if (game.dead) return;
    if (panel.open) {
      panel.close();
      chest = null;
      game.paused = false;
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      return;
    }
    if (game.paused) return;
    chest = storage ?? null;
    panel.setAttribute("aria-label", chest ? "Túi đồ và rương" : "Túi đồ và chế tạo");
    element("chest-panel").hidden = !chest;
    element("craft-panel").hidden = details.hidden = element("bag-tip").hidden = !!chest;
    inspected = bag.selected;
    game.paused = true;
    render(chest ? "Chọn đồ trong túi để gửi cả chồng vào rương." : "");
    panel.showModal();
    panel.scrollTop = 0;
    if (craft) {
      const heading = panel.querySelector("h3");
      heading?.focus({ preventScroll: true });
      const section = element("craft-panel");
      panel.scrollTop = Math.max(
        0,
        section.offsetTop - (panel.querySelector("header")?.offsetHeight ?? 0) - 10,
      );
    }
  }

  function select(index: number) {
    if (game.dead || chest) return;
    if (panel.open) {
      if (bag.slots[inspected]) bag.move(inspected, index);
      bag.select(index);
      inspected = index;
      render();
    } else {
      bag.select(index);
      const item = bag.held && Items[bag.held.id];
      if (item) game.say(item.name + (item.stat ? " · F để dùng" : ""));
    }
  }

  openBag.addEventListener("click", () => toggle());
  openCraft.addEventListener("click", () => toggle(true));
  close.addEventListener("click", () => toggle());
  panel.addEventListener("cancel", (event) => {
    event.preventDefault();
    toggle();
  });
  hotbar.addEventListener("click", (event) => {
    const button = clickedButton(event);
    if (button) select(Number(button.dataset.index));
  });
  grid.addEventListener("click", (event) => {
    const button = clickedButton(event);
    if (!button) return;
    if (chest) return transfer(bag, chest, Number(button.dataset.index));
    inspected = Number(button.dataset.index);
    render();
  });
  function transfer(from: Inventory, to: Inventory, index: number) {
    const slot = from.slots[index];
    if (!slot) return;
    const success = from.transferTo(index, to);
    const action = from === bag ? "Đã gửi " : "Đã lấy ";
    render(
      success
        ? action + slot.count + " " + Items[slot.id].name.toLowerCase() + "."
        : "Không đủ chỗ để chuyển cả chồng.",
    );
  }
  chestGrid.addEventListener("click", (event) => {
    const cell = clickedButton(event);
    if (chest && cell) transfer(chest, bag, Number(cell.dataset.index));
  });
  grid.addEventListener("dragstart", (event) => {
    const button = clickedButton(event);
    if (!button) return;
    dragging = Number(button.dataset.index);
    if (!event.dataTransfer) return;
    event.dataTransfer.setData("text/plain", String(dragging));
    event.dataTransfer.effectAllowed = "move";
  });
  grid.addEventListener("dragend", () => {
    dragging = null;
  });
  grid.addEventListener("dragover", (event) => {
    if (dragging !== null) event.preventDefault();
  });
  grid.addEventListener("drop", (event) => {
    event.preventDefault();
    const button = clickedButton(event);
    if (dragging === null || !button) return;
    inspected = Number(button.dataset.index);
    bag.move(dragging, inspected);
    dragging = null;
    render();
  });
  details.addEventListener("click", (event) => {
    const action = clickedButton(event)?.dataset.action;
    if (action === "equip")
      return select(inspected < InventoryConfig.hotbar ? inspected : bag.selected);
    if (action === "discard") bag.removeOne(inspected);
    if (action === "use") Interactions.use(game, inspected);
    if (action) render(action === "use" ? game.message.text : "");
  });
  recipes.addEventListener("click", (event) => {
    const id = clickedButton(event)?.dataset.craft;
    const previous = bag.slots;
    if (!id || !isRecipe(id) || !Crafting.craft(game, id)) return;
    if (id !== "pack") {
      inspected = bag.slots.findIndex(
        (slot, index) =>
          slot?.id === id && (previous[index]?.id !== id || previous[index].count < slot.count),
      );
    }
    render(
      id === "pack"
        ? "Đã mở thêm " + InventoryConfig.extraSlots + " ô."
        : "Đã chế tạo " + Crafting.name(id).toLowerCase() + ".",
    );
  });

  function subscribe() {
    const stopInventory = bag.changed.subscribe(updateHotbar);
    const stopGame = game.ended.subscribe(updateHotbar);
    updateHotbar();
    return () => {
      stopInventory();
      stopGame();
    };
  }
  let unsubscribe = subscribe();

  function setGame(next: Game) {
    unsubscribe();
    game = next;
    bag = game.player.inventory;
    dragging = null;
    unsubscribe = subscribe();
  }

  return { setGame, toggle, select, openChest: (storage: Inventory) => toggle(false, storage) };
}
