"use strict";

const Items = {
  food: { name: "Quả mọng", stack: 10, info: "Ăn một quả để hồi 30 điểm no.", stat: "hunger", gain: 30 },
  wood: { name: "Gỗ", stack: 20, info: "Chặt cây lấy gỗ. Thêm một gỗ vào trại để lửa cháy thêm 4 giờ." },
  stone: { name: "Đá", stack: 20, info: "Nhặt từ tảng đá để làm rìu và cuốc." },
  fiber: { name: "Sợi cây", stack: 20, info: "Thu được khi đốn hết một cây. Dùng để bện dây." },
  herb: { name: "Thảo dược", stack: 20, info: "Thu được khi hái quả. Dùng làm băng cứu thương." },
  coal: { name: "Than", stack: 20, info: "Dùng cuốc khai thác đá để lấy than làm đuốc." },
  axe: { name: "Rìu đá", stack: 1, durability: 12, info: "Đốn hết một cây chỉ với một lần nhấn E." },
  pick: { name: "Cuốc đá", stack: 1, durability: 12, info: "Khai thác 4 đá và 1 than mỗi lần nhấn E." },
  torch: { name: "Đuốc", stack: 1, info: "Cầm trên tay để tăng gấp đôi tầm sáng ban đêm." },
  bandage: {
    name: "Băng cứu thương",
    stack: 5,
    info: "Hồi 30 máu khi bị thương.",
    stat: "hp",
    gain: 30,
  },
  rope: { name: "Dây thừng", stack: 10, info: "Dùng hai dây thừng cùng gỗ để mở rộng túi." },
};

class Inventory {
  constructor() {
    this.slots = Array(18).fill(null);
    this.slots[0] = { id: "food", count: 1 };
    this.selected = 0;
    this.revision = 0;
  }

  get held() {
    return this.slots[this.selected];
  }

  count(id) {
    return this.slots.reduce((sum, slot) => sum + (slot?.id === id ? slot.count : 0), 0);
  }

  select(index) {
    if (!Number.isInteger(index) || index < 0 || index >= 9) return;
    this.selected = index;
    this.revision++;
  }

  // Dùng bản sao để chỉ trừ nguyên liệu khi đủ chỗ cho toàn bộ kết quả.
  plan(cost, loot) {
    const slots = this.slots.map((slot) => slot && { ...slot });
    for (const [id, amount] of Object.entries(cost)) {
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
    for (const [id, amount] of Object.entries(loot)) {
      let left = amount;
      const { stack, durability } = Items[id];
      while (left > 0) {
        let index = slots.findIndex((slot) => slot?.id === id && slot.count < stack);
        if (index < 0) {
          index = slots.indexOf(null);
          if (index < 0) return null;
          slots[index] = { id, count: 0 };
          if (durability) slots[index].durability = durability;
        }
        const added = Math.min(stack - slots[index].count, left);
        slots[index].count += added;
        left -= added;
      }
    }
    return slots;
  }

  exchange(cost, loot) {
    const slots = this.plan(cost, loot);
    if (!slots) return false;
    this.slots = slots;
    this.revision++;
    return true;
  }

  move(from, to) {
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
    this.revision++;
  }

  removeOne(index) {
    const slot = this.slots[index];
    if (!slot) return;
    if (--slot.count === 0) this.slots[index] = null;
    this.revision++;
  }

  wearTool() {
    if (!this.held?.durability) return false;
    this.revision++;
    if (--this.held.durability > 0) return false;
    this.slots[this.selected] = null;
    return true;
  }
}
