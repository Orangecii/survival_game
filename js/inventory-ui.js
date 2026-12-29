"use strict";

function createInventoryUI() {
  const panel = document.getElementById("pack");
  const grid = document.getElementById("bag-slots");
  const hotbar = document.getElementById("hotbar");
  const recipes = document.getElementById("recipes");
  const details = document.getElementById("details");
  const note = document.getElementById("pack-note");
  const openBag = document.getElementById("open-bag");
  const openCraft = document.getElementById("open-craft");
  const close = document.getElementById("close-bag");

  let game, bag;
  let lastRevision = -1;
  let inspected = 0;
  let dragging = null;

  function slotButton(slot, index, selected, inBag) {
    const item = slot && Items[slot.id];
    const title = slot ? item.name + " × " + slot.count : "Ô trống";
    const meter = slot?.durability
      ? `<span class="wear"><i style="width:${(slot.durability / item.durability) * 100}%"></i></span>`
      : "";
    return `<button class="slot" data-index="${index}" aria-pressed="${selected}"
       draggable="${!!slot && inBag}" aria-label="Ô ${index + 1}, ${title}" title="${title}">
      ${index < 9 ? `<span class="key">${index + 1}</span>` : ""}
      ${slot ? itemIcon(slot.id) : ""}
      ${item?.stack > 1 ? `<b>${slot.count}</b>` : ""}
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
        <button data-action="equip">${inspected === bag.selected ? "Đang cầm" : "Cầm tay"}</button>
        ${item.stat ? '<button data-action="use">Dùng</button>' : ""}
        <button data-action="discard">Bỏ 1</button>
      </div>`;
    details.querySelector('[data-action="equip"]').disabled = inspected === bag.selected;
  }

  function showRecipes() {
    let available = 0;
    recipes.innerHTML = Object.entries(Recipes)
      .map(([id, cost]) => {
        const reason = Crafting.blockedReason(bag, id);
        if (!reason) available++;
        const ingredients = Object.entries(cost)
          .map(([key, needed]) => {
            const have = bag.count(key);
            return `<span title="${Items[key].info}" class="${have < needed ? "missing" : "enough"}">${Items[key].name} ${have}/${needed}</span>`;
          })
          .join("");
        return `<div class="recipe" title="${Crafting.description(id)}">
        ${itemIcon(id)}
        <div><strong>${Crafting.name(id)}</strong><div class="cost">${ingredients}</div></div>
        <button data-craft="${id}" aria-label="Chế tạo ${Crafting.name(id)}" ${reason ? "disabled" : ""} title="${reason || Crafting.description(id)}">
          ${reason === "Đã nâng cấp" ? "Đã có" : reason === "Túi đầy" ? "Túi đầy" : "Chế"}
        </button>
      </div>`;
      })
      .join("");
    document.getElementById("craft-count").textContent = available + " khả dụng";
  }

  function render(message = "") {
    const focused = document.activeElement?.dataset;
    const occupied = bag.slots.filter(Boolean).length;
    document.getElementById("capacity").textContent = occupied + " / " + bag.slots.length + " ô";
    grid.innerHTML = bag.slots.map((slot, i) => slotButton(slot, i, i === inspected, true)).join("");
    showDetails();
    showRecipes();
    note.textContent = message;

    // Giữ vị trí điều khiển bằng bàn phím sau khi cập nhật các ô và nút.
    if (focused?.index) grid.children[Number(focused.index)]?.focus({ preventScroll: true });
    if (focused?.action)
      details.querySelector('[data-action="' + focused.action + '"]')?.focus({ preventScroll: true });
    if (focused?.craft)
      recipes.querySelector('[data-craft="' + focused.craft + '"]')?.focus({ preventScroll: true });
  }

  function update(current) {
    if (current !== game) {
      game = current;
      bag = game.player.inventory;
      lastRevision = -1;
    }
    if (lastRevision === bag.revision && openBag.disabled === game.dead) return;
    lastRevision = bag.revision;
    document.getElementById("resources").textContent =
      `🍓 ${bag.count("food")}  🪵 ${bag.count("wood")}  🪨 ${bag.count("stone")}`;
    hotbar.innerHTML = bag.slots
      .slice(0, 9)
      .map((slot, i) => slotButton(slot, i, i === bag.selected, false))
      .join("");
    openBag.disabled = openCraft.disabled = game.dead;
    hotbar.inert = game.dead;
  }

  function toggle(craft = false) {
    if (game.dead) return;
    if (panel.open) {
      panel.close();
      game.paused = false;
      document.activeElement?.blur();
      return;
    }
    inspected = bag.selected;
    game.paused = true;
    render();
    panel.showModal();
    panel.scrollTop = 0;
    if (craft) {
      const heading = panel.querySelector("h3");
      heading.focus({ preventScroll: true });
      const section = document.getElementById("craft-panel");
      panel.scrollTop = Math.max(0, section.offsetTop - panel.querySelector("header").offsetHeight - 10);
    }
  }

  function select(index) {
    if (game.dead) return;
    if (panel.open) {
      if (bag.slots[inspected]) bag.move(inspected, index);
      bag.select(index);
      inspected = index;
      render();
    } else {
      bag.select(index);
      const item = bag.held && Items[bag.held.id];
      if (item) game.say(item.name + (item.stat ? " · F để dùng" : ""));
      update(game);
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
    const button = event.target.closest("[data-index]");
    if (button) select(Number(button.dataset.index));
  });
  grid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-index]");
    if (!button) return;
    inspected = Number(button.dataset.index);
    render();
  });
  grid.addEventListener("dragstart", (event) => {
    const button = event.target.closest("[data-index]");
    if (!button) return;
    dragging = Number(button.dataset.index);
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
    const button = event.target.closest("[data-index]");
    if (dragging === null || !button) return;
    inspected = Number(button.dataset.index);
    bag.move(dragging, inspected);
    dragging = null;
    render();
  });
  details.addEventListener("click", (event) => {
    const action = event.target.closest("button")?.dataset.action;
    if (action === "equip") return select(inspected < 9 ? inspected : bag.selected);
    if (action === "discard") bag.removeOne(inspected);
    if (action === "use") Interactions.use(game, inspected);
    if (action) render(action === "use" ? game.message.text : "");
  });
  recipes.addEventListener("click", (event) => {
    const id = event.target.closest("button")?.dataset.craft;
    const previous = bag.slots;
    if (!id || !Crafting.craft(game, id)) return;
    if (id !== "pack") {
      inspected = bag.slots.findIndex(
        (slot, index) =>
          slot?.id === id && (previous[index]?.id !== id || previous[index].count < slot.count),
      );
    }
    render(id === "pack" ? "Đã mở thêm 6 ô." : "Đã chế tạo " + Crafting.name(id).toLowerCase() + ".");
  });

  return { update, toggle, select };
}
