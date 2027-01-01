import { test } from "vitest";
import assert from "node:assert/strict";
import { Inventory } from "../../src/features/inventory/Inventory";

test("Rương không nhận một phần chồng khi hết ô, gộp đủ khi có chỗ", () => {
  const bag = new Inventory();
  const chest = new Inventory(1);
  bag.exchange({}, { wood: 3 });
  chest.exchange({}, { wood: 19 });
  assert.equal(bag.transferTo(1, chest), false);
  assert.equal(bag.count("wood"), 3);
  assert.equal(chest.count("wood"), 19);
  chest.exchange({ wood: 2 }, {});
  assert.equal(bag.transferTo(1, chest), true);
  assert.equal(chest.count("wood"), 20);
  assert.equal(bag.count("wood"), 0);
  assert.equal(bag.transferTo(1, chest), false);
});

test("Túi gộp chồng, đổi vị trí và giữ nguyên số đồ khi gộp không hết", () => {
  const bag = new Inventory();
  assert.equal(bag.slots.length, 18);
  assert.ok(bag.exchange({}, { wood: 25 }));
  assert.equal(bag.slots[1]?.count, 20);
  assert.equal(bag.slots[2]?.count, 5);
  bag.move(1, 2);
  assert.equal(bag.slots[1]?.count, 5);
  assert.equal(bag.slots[2]?.count, 20);
  bag.move(1, 0);
  assert.equal(bag.held?.id, "wood");
  assert.equal(bag.slots[1]?.id, "food");
  bag.move(0, 99);
  bag.select(9);
  assert.equal(bag.selected, 0);
  assert.equal(bag.count("wood"), 25);
  assert.equal(bag.count("food"), 1);
  assert.ok(bag.exchange({ wood: 22 }, {}));
  assert.equal(bag.count("wood"), 3);
});

test("Túi chỉ thông báo sau khi thay đổi thành công, kể cả khi công cụ bị hỏng", () => {
  const bag = new Inventory();
  const snapshots: (number | undefined)[] = [];
  const unsubscribe = bag.changed.subscribe(() => snapshots.push(bag.held?.durability));
  assert.equal(bag.exchange({ wood: 1 }, { axe: 1 }), false);
  assert.deepEqual(snapshots, []);
  bag.exchange({ food: 1 }, { axe: 1 });
  bag.wearTool();
  assert.deepEqual(snapshots, [12, 11]);
  for (let i = 0; i < 11; i++) bag.wearTool();
  assert.equal(snapshots.at(-1), undefined);
  assert.equal(snapshots.length, 13);
  unsubscribe();
  bag.exchange({}, { pick: 1 });
  assert.equal(snapshots.length, 13);
});
