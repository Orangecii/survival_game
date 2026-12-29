"use strict";

const Recipes = {
  axe: { wood: 2, stone: 2 },
  pick: { wood: 3, stone: 2 },
  torch: { wood: 1, coal: 1 },
  bandage: { herb: 3 },
  rope: { fiber: 2 },
  pack: { rope: 2, wood: 2 },
};

const Crafting = {
  name(id) {
    return id === "pack" ? "Túi mở rộng" : Items[id].name;
  },

  description(id) {
    return id === "pack" ? "Thêm 6 ô cho ván này. Chỉ nâng cấp một lần." : Items[id].info;
  },

  blockedReason(bag, id) {
    if (!Object.hasOwn(Recipes, id)) return "Không có công thức";
    if (id === "pack" && bag.slots.length > 18) return "Đã nâng cấp";
    const cost = Recipes[id];
    if (Object.entries(cost).some(([item, n]) => bag.count(item) < n)) return "Thiếu nguyên liệu";
    if (id !== "pack" && !bag.plan(cost, { [id]: 1 })) return "Túi đầy";
    return "";
  },

  craft(game, id) {
    const bag = game.player.inventory;
    if (game.dead || this.blockedReason(bag, id)) return false;
    const upgrade = id === "pack";
    if (!bag.exchange(Recipes[id], upgrade ? {} : { [id]: 1 })) return false;
    if (upgrade) bag.slots.push(...Array(6).fill(null));
    return true;
  },
};
