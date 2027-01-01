import type { ItemAmounts } from "./items";

export interface SpeciesDefinition {
  name: string;
  hp: number;
  attack: number;
  speed: number;
  half: number;
  loot: ItemAmounts;
}

export const Species = {
  rabbit: { name: "Thỏ", hp: 15, attack: 0, speed: 118, half: 7, loot: { meat: 1, hide: 1 } },
  boar: { name: "Lợn rừng", hp: 65, attack: 12, speed: 84, half: 10, loot: { meat: 3, hide: 2 } },
  wolf: { name: "Sói", hp: 48, attack: 15, speed: 82, half: 9, loot: { meat: 2, hide: 2 } },
  raider: { name: "Sói đỏ", hp: 58, attack: 13, speed: 70, half: 9, loot: { hide: 1, meat: 1 } },
  bat: { name: "Dơi hang", hp: 30, attack: 8, speed: 114, half: 7, loot: { hide: 1, coal: 1 } },
  guardian: {
    name: "Hộ vệ đá",
    hp: 185,
    attack: 24,
    speed: 44,
    half: 12,
    loot: { iron: 3, crystal: 3 },
  },
} satisfies Record<string, SpeciesDefinition>;

export type AnimalKind = keyof typeof Species;
