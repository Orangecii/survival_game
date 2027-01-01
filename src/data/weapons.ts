interface WeaponDefinition {
  reach: number;
  damage: number;
  delay: number;
  energy: number;
}

export const Weapons = {
  fist: { reach: 35, damage: 9, delay: 0.36, energy: 1 },
  axe: { reach: 43, damage: 17, delay: 0.52, energy: 2 },
  spear: { reach: 64, damage: 26, delay: 0.46, energy: 2 },
  sword: { reach: 55, damage: 38, delay: 0.56, energy: 3 },
  bow: { reach: 360, damage: 32, delay: 0.65, energy: 3 },
} satisfies Record<string, WeaponDefinition>;

export type WeaponId = keyof typeof Weapons;
