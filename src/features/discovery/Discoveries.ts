import { Config } from "../../config/game.config";
import { EventBus } from "../../core/EventBus";
import { Species, type AnimalKind } from "../../data/enemies";
import { Items, type ItemId } from "../../data/items";
import type { Point } from "../../utils/math";
import type { Animal } from "../enemies/Animal";
import type { Inventory } from "../inventory/Inventory";

import { badgeIds, type Badge } from "../progress/Progress";
export type DiscoveryPage = "items" | "animals" | "journey";
export const itemIds = Object.keys(Items) as ItemId[];
export const animalKinds = Object.keys(Species) as AnimalKind[];

export class Discoveries {
  readonly badges = new Set<Badge>();
  readonly items = new Set<ItemId>();
  readonly animals = new Set<AnimalKind>();
  readonly changed = new EventBus<DiscoveryPage>();

  constructor(saved?: unknown) {
    if (!saved || typeof saved !== "object") return;
    if ("badges" in saved && Array.isArray(saved.badges)) {
      for (const id of saved.badges) if (badgeIds.includes(id)) this.badges.add(id);
    }
    if ("items" in saved && Array.isArray(saved.items)) {
      for (const id of saved.items) if (itemIds.includes(id)) this.items.add(id);
    }
    if ("animals" in saved && Array.isArray(saved.animals)) {
      for (const kind of saved.animals) if (animalKinds.includes(kind)) this.animals.add(kind);
    }
  }

  snapshot() {
    return {
      items: [...this.items],
      animals: [...this.animals],
      ...(this.badges.size ? { badges: [...this.badges] } : {}),
    };
  }

  merge(other: Discoveries) {
    for (const id of ["items", "animals", "journey"] as const) {
      const key = id === "journey" ? "badges" : id;
      const values: Set<string> = this[key];
      const before = values.size;
      for (const value of other[key]) values.add(value);
      if (values.size !== before) this.changed.emit(id);
    }
  }
  recordInventory(bag: Inventory) {
    const before = this.items.size;
    for (const slot of bag.slots) if (slot) this.items.add(slot.id);
    if (this.items.size > before) this.changed.emit("items");
  }

  // Tính theo vùng nhìn thực của camera để thú sinh ra ngoài màn hình chưa được ghi nhận.
  observe(animals: readonly Animal[], camera: Point) {
    const before = this.animals.size;
    for (const a of animals) {
      if (a.hp <= 0 || this.animals.has(a.kind)) continue;
      if (
        a.x >= camera.x &&
        a.x < camera.x + Config.viewWidth &&
        a.y >= camera.y &&
        a.y < camera.y + Config.viewHeight
      )
        this.animals.add(a.kind);
    }
    if (this.animals.size > before) this.changed.emit("animals");
  }
}
