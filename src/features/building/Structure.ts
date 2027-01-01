import { chestSlots, type BuildingKind } from "../../data/buildings";
import type { Point } from "../../utils/math";
import { tileCenter } from "../../world/Tile";
import { Inventory } from "../inventory/Inventory";

export interface Fire extends Point {
  fuel: number;
}

// Công trình dùng tọa độ ô. Nguồn sáng và vùng bảo vệ dùng pixel.
export interface Floor extends Point {
  roof: boolean;
}
export function maxIntegrity(level: number) {
  return level * 80;
}
export type Structure = Point & { level: number; hp: number; cooldown: number } & (
    | { kind: "wall" | "tent" | "bed" | "bench" | "trap" | "tower" }
    | { kind: "gate"; open: boolean }
    | { kind: "fire"; fire: Fire }
    | { kind: "plot" | "coop"; stage: "empty" | "dry" | "growing" | "ready"; hours: number }
    | { kind: "chest"; storage: Inventory }
  );

export function createStructure(kind: BuildingKind, x: number, y: number): Structure {
  const base = { x, y, hp: maxIntegrity(1), level: 1, cooldown: 0 };
  switch (kind) {
    case "floor":
    case "roof":
      throw Error("Dùng lớp nền để đặt sàn và mái.");
    case "gate":
      return { kind, ...base, open: false };
    case "fire":
      return { kind, ...base, fire: { x: tileCenter(x), y: tileCenter(y), fuel: 0 } };
    case "plot":
    case "coop":
      return { kind, ...base, stage: "empty", hours: 0 };
    case "chest":
      return { kind, ...base, storage: new Inventory(chestSlots) };
    default:
      return { kind, ...base };
  }
}
