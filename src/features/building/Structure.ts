import { chestSlots, type BuildingKind } from "../../data/buildings";
import type { Point } from "../../utils/math";
import { tileCenter } from "../../world/Tile";
import { Inventory } from "../inventory/Inventory";

export interface Fire extends Point {
  fuel: number;
}

// Công trình dùng tọa độ ô. Nguồn sáng và vùng bảo vệ dùng pixel.
export type Structure = Point &
  (
    | { kind: "wall" | "tent" }
    | { kind: "gate"; open: boolean }
    | { kind: "fire"; fire: Fire }
    | { kind: "plot" | "coop"; stage: "empty" | "dry" | "growing" | "ready"; hours: number }
    | { kind: "chest"; storage: Inventory }
  );

export function createStructure(kind: BuildingKind, x: number, y: number): Structure {
  switch (kind) {
    case "gate":
      return { kind, x, y, open: false };
    case "fire":
      return { kind, x, y, fire: { x: tileCenter(x), y: tileCenter(y), fuel: 0 } };
    case "plot":
    case "coop":
      return { kind, x, y, stage: "empty", hours: 0 };
    case "chest":
      return { kind, x, y, storage: new Inventory(chestSlots) };
    default:
      return { kind, x, y };
  }
}
