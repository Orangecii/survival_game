import { InventoryConfig } from "../../config/inventory.config";
import type { Game } from "../../core/Game";
import { Items, itemEntries } from "../../data/items";
import { Recipes, isRecipe, type RecipeId } from "../../data/recipes";
import type { Inventory } from "../inventory/Inventory";

export const Crafting = {
  name(id: RecipeId) {
    if (id === "arrow") return Recipes.arrow.output.arrow + " mũi tên";
    return id === "pack" ? "Túi mở rộng" : Items[id].name;
  },

  description(id: RecipeId) {
    return id === "pack"
      ? "Thêm " + Recipes.pack.extraSlots + " ô cho ván này. Chỉ nâng cấp một lần."
      : Items[id].info;
  },

  blockedReason(bag: Inventory, id: RecipeId) {
    if (id === "pack" && bag.slots.length > InventoryConfig.slots) return "Đã nâng cấp";
    const recipe = Recipes[id];
    if (itemEntries(recipe.cost).some(([item, n]) => bag.count(item) < n))
      return "Thiếu nguyên liệu";
    if ("output" in recipe && !bag.plan(recipe.cost, recipe.output)) return "Túi đầy";
    return "";
  },

  craft(game: Game, id: string) {
    const bag = game.player.inventory;
    if (game.dead || !isRecipe(id) || this.blockedReason(bag, id)) return false;
    const recipe = Recipes[id];
    if ("extraSlots" in recipe) return bag.exchange(recipe.cost, {}, recipe.extraSlots);
    if (!bag.exchange(recipe.cost, recipe.output)) return false;
    if (id === "pick") game.progress.mark(game, "pick");
    if (id === "sword") game.progress.award(game, "smith");
    return true;
  },
};
