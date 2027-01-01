import { InventoryConfig } from "../config/inventory.config";
import type { ItemAmounts } from "./items";

export const Recipes = {
  axe: { cost: { wood: 2, stone: 2 }, output: { axe: 1 } },
  pick: { cost: { wood: 3, stone: 2 }, output: { pick: 1 } },
  spear: { cost: { wood: 3, stone: 1 }, output: { spear: 1 } },
  bow: { cost: { wood: 3, rope: 2 }, output: { bow: 1 } },
  arrow: { cost: { wood: 1, stone: 1 }, output: { arrow: 5 } },
  armor: { cost: { hide: 3, rope: 1 }, output: { armor: 1 } },
  torch: { cost: { wood: 1, coal: 1 }, output: { torch: 1 } },
  bandage: { cost: { herb: 3 }, output: { bandage: 1 } },
  rope: { cost: { fiber: 2 }, output: { rope: 1 } },
  sword: { cost: { iron: 3, wood: 1, coal: 1 }, output: { sword: 1 } },
  beacon: { cost: { crystal: 3, iron: 2, wood: 3 }, output: { beacon: 1 } },
  rod: { cost: { wood: 2, fiber: 1 }, output: { rod: 1 } },
  net: { cost: { fiber: 3 }, output: { net: 1 } },
  raft: { cost: { wood: 6, rope: 1 }, output: { raft: 1 } },
  tonic: { cost: { pearl: 1, herb: 1 }, output: { tonic: 1 } },
  relic: { cost: { pearl: 2, crystal: 2 }, output: { relic: 1 } },
  pack: { cost: { rope: 2, wood: 2 }, extraSlots: InventoryConfig.extraSlots },
} satisfies Record<
  string,
  { cost: ItemAmounts } & ({ output: ItemAmounts } | { extraSlots: number })
>;

export type RecipeId = keyof typeof Recipes;

export function isRecipe(id: string): id is RecipeId {
  return Object.hasOwn(Recipes, id);
}

export const recipeIds = Object.keys(Recipes) as RecipeId[];
