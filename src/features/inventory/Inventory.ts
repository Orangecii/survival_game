import { Items, itemEntries, type ItemId, type ItemAmounts } from "../../data/items";
import { EventBus } from "../../core/EventBus";
import { InventoryConfig } from "../../config/inventory.config";

export interface Slot {
  id: ItemId;
  count: number;
  durability?: number;
}

export class Inventory {
  readonly changed = new EventBus();
  slots: (Slot | null)[];
  selected = 0;

  constructor(storageSize?: number) {
    this.slots = Array(storageSize ?? InventoryConfig.slots).fill(null);
    if (storageSize === undefined) this.slots[0] = { id: "food", count: 1 };
  }

  // Chỉ áp dụng khi chuyển được cả chồng. Dụng cụ phải giữ đúng độ bền còn lại.
  transferTo(index: number, destination: Inventory) {
    const slot = this.slots[index];
    if (!slot || destination === this) return false;
    const next = destination.plan({}, { [slot.id]: slot.count });
    if (!next) return false;
    if (slot.durability !== undefined) {
      const empty = destination.slots.indexOf(null);
      if (empty < 0) return false;
      next[empty] = { ...slot };
    }
    destination.slots = next;
    this.slots[index] = null;
    this.changed.emit();
    destination.changed.emit();
    return true;
  }

  get held() {
    return this.slots[this.selected];
  }

  count(id: ItemId) {
    return this.slots.reduce((sum, slot) => sum + (slot?.id === id ? slot.count : 0), 0);
  }

  select(index: number) {
    if (!Number.isInteger(index) || index < 0 || index >= InventoryConfig.hotbar) return;
    if (this.selected === index) return;
    this.selected = index;
    this.changed.emit();
  }

  // Dùng bản sao để chỉ trừ nguyên liệu khi đủ chỗ cho toàn bộ kết quả.
  plan(cost: ItemAmounts, loot: ItemAmounts) {
    const slots = this.slots.map((slot) => slot && { ...slot });
    for (const [id, amount] of itemEntries(cost)) {
      let need = amount;
      for (let i = 0; i < slots.length && need > 0; i++) {
        const slot = slots[i];
        if (slot?.id !== id) continue;
        const used = Math.min(need, slot.count);
        need -= used;
        slot.count -= used;
        if (!slot.count) slots[i] = null;
      }
      if (need) return null;
    }
    for (const [id, amount] of itemEntries(loot)) {
      let left = amount;
      const { stack, durability } = Items[id];
      while (left > 0) {
        let index = slots.findIndex((slot) => slot?.id === id && slot.count < stack);
        if (index < 0) {
          index = slots.indexOf(null);
          if (index < 0) return null;
          slots[index] = durability ? { id, count: 0, durability } : { id, count: 0 };
        }
        const slot = slots[index];
        if (!slot) return null;
        const added = Math.min(stack - slot.count, left);
        slot.count += added;
        left -= added;
      }
    }
    return slots;
  }

  exchange(cost: ItemAmounts, loot: ItemAmounts, additionalSlots = 0) {
    const slots = this.plan(cost, loot);
    if (!slots) return false;
    if (additionalSlots) slots.push(...Array<null>(additionalSlots).fill(null));
    this.slots = slots;
    this.changed.emit();
    return true;
  }

  move(from: number, to: number) {
    const source = this.slots[from];
    const target = this.slots[to];
    if (!source || target === undefined || from === to) return;
    const limit = Items[source.id].stack;
    if (target?.id === source.id && target.count < limit) {
      const n = Math.min(source.count, limit - target.count);
      target.count += n;
      source.count -= n;
      if (!source.count) this.slots[from] = null;
    } else {
      [this.slots[from], this.slots[to]] = [target, source];
    }
    this.changed.emit();
  }

  removeOne(index: number) {
    const slot = this.slots[index];
    if (!slot) return;
    if (--slot.count === 0) this.slots[index] = null;
    this.changed.emit();
  }

  wearTool(index = this.selected) {
    const slot = this.slots[index];
    if (!slot?.durability) return false;
    const broken = --slot.durability === 0;
    if (broken) this.slots[index] = null;
    this.changed.emit();
    return broken;
  }
}
