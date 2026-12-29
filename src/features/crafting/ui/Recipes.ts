import { itemEntries, Items } from "../../../data/items";
import { Recipes, recipeIds } from "../../../data/recipes";
import { element } from "../../../ui/dom";
import type { Inventory } from "../../inventory/Inventory";
import { itemIcon } from "../../inventory/ui/ItemIcon";
import { Crafting } from "../CraftingSystem";

export function showRecipes(recipes: HTMLElement, bag: Inventory) {
  let available = 0;
  const scroll = recipes.scrollTop;
  recipes.innerHTML = recipeIds
    .map((id) => {
      const cost = Recipes[id].cost;
      const reason = Crafting.blockedReason(bag, id);
      if (!reason) available++;
      const ingredients = itemEntries(cost)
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
  recipes.scrollTop = scroll;
  element("craft-count").textContent = available + " khả dụng";
}
