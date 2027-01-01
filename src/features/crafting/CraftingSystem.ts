import { InventoryConfig } from "../../config/inventory.config";
import type { Game } from "../../core/Game";
import { nearby } from "../adventure/Voyage";
import { Items, itemEntries, type ItemAmounts } from "../../data/items";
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

  cost(id: RecipeId, g?: Game): ItemAmounts {
    if (g?.mode === "sandbox") return {};
    const cost: ItemAmounts = { ...Recipes[id].cost };
    if (g?.skills.has("thrift") && cost.wood && cost.wood >= 2) cost.wood--;
    return cost;
  },
  blockedReason(bag: Inventory, id: RecipeId, game?: Game) {
    if (game?.mode !== "sandbox") {
      if (id === "relic" && !game?.voyage.opened) return "Mở cửa đá trong hang";
      if (id === "tonic" && !game?.skills.has("master")) return "Cần kỹ năng Nghệ nhân";
      if (
        (id === "relic" || id === "tonic") &&
        (!game ||
          ![...game.world.structures.values()].some(
            (s) => s.kind === "bench" && nearby(game, s, 66),
          ))
      )
        return "Đứng cạnh bàn chế tạo";
    }
    const cost = this.cost(id, game);
    if (id === "pack" && bag.slots.length > InventoryConfig.slots) return "Đã nâng cấp";
    const recipe = Recipes[id];
    if (itemEntries(cost).some(([item, n]) => bag.count(item) < n)) return "Thiếu nguyên liệu";
    if ("output" in recipe && !bag.plan(cost, recipe.output)) return "Túi đầy";
    return "";
  },

  craft(game: Game, id: string) {
    const bag = game.player.inventory;
    if (game.dead || !isRecipe(id) || this.blockedReason(bag, id, game)) return false;
    const recipe = Recipes[id];
    const cost = this.cost(id, game);
    if (
      !("extraSlots" in recipe
        ? bag.exchange(cost, {}, recipe.extraSlots)
        : bag.exchange(cost, recipe.output))
    )
      return false;
    game.skills.gain(game, 6);
    if (id === "pick") game.progress.mark(game, "pick");
    if (id === "sword") game.progress.award(game, "smith");
    return true;
  },
};
