const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// Nạp phần logic theo cùng cách các script dùng chung phạm vi trong trình duyệt.
const context = vm.createContext({});
for (const name of [
  "config",
  "terrain",
  "camera",
  "world",
  "inventory",
  "crafting",
  "player",
  "interactions",
  "enemies",
  "game",
]) {
  const filename = path.join(__dirname, "..", "js", name + ".js");
  vm.runInContext(fs.readFileSync(filename, "utf8"), context, { filename });
}
const { Game, Config, Tile, Interactions, Camera, Inventory, Crafting, Items } = vm.runInContext(
  "({ Game, Config, Tile, Interactions, Camera, Inventory, Crafting, Items })",
  context,
);
const idle = { x: 0, y: 0, sprint: false };

function placeInFront(game, type) {
  const tile = game.world.tiles[Config.spawn.y + 1][Config.spawn.x];
  tile.type = type;
  return tile;
}

test("Cùng mã đảo cho cùng bản đồ với trạng thái độc lập", () => {
  const first = new Game(0);
  const second = new Game(0);
  assert.deepEqual(first.world.tiles, second.world.tiles);
  assert.equal(first.world.seed, 0);
  first.player.inventory.removeOne(0);
  first.world.tiles[0][0].active = false;
  assert.equal(second.player.inventory.count("food"), 1);
  assert.equal(second.world.tiles[0][0].active, true);
  assert.equal(second.day, 1);
  assert.equal(second.hour, 6);
});

test("Chạy chéo giữ đúng tốc độ và không xuyên vật cản", () => {
  const game = new Game();
  const { player } = game;
  const { x, y } = player;
  game.update(0.05, { x: 1, y: 1, sprint: true });
  assert.ok(Math.abs(Math.hypot(player.x - x, player.y - y) - 8.4) < 1e-9);
  placeInFront(game, Tile.ROCK);
  const before = player.y;
  game.update(0.05, { x: 0, y: 1, sprint: false });
  assert.equal(player.y, before);
});

test("Ba lần chặt cho ba gỗ, gốc cây đi qua được tới khi cây mọc lại", () => {
  const game = new Game();
  const tile = placeInFront(game, Tile.TREE);
  const blocked = () => game.world.isSolid(Config.spawn.x, Config.spawn.y + 1);
  assert.ok(blocked());
  for (let i = 0; i < 3; i++) Interactions.interact(game);
  assert.equal(game.player.inventory.count("wood"), 3);
  assert.equal(tile.active, false);
  assert.equal(blocked(), false);
  game.world.update(90, 90 / Config.secondsPerHour);
  assert.ok(blocked());
});

test("Hái quả, ăn và uống tuân theo giới hạn chỉ số và thời gian chờ", () => {
  const game = new Game();
  const { player } = game;
  const bush = placeInFront(game, Tile.BUSH);
  Interactions.interact(game);
  Interactions.interact(game);
  assert.equal(player.inventory.count("food"), 3);
  Interactions.eat(game);
  assert.equal(player.inventory.count("food"), 2);
  assert.equal(player.hunger, 100);
  game.world.update(45, 45 / Config.secondsPerHour);
  assert.equal(bush.active, true);
  placeInFront(game, Tile.WATER);
  player.thirst = 50;
  Interactions.interact(game);
  Interactions.interact(game);
  assert.equal(player.thirst, 72);
});

test("Một gỗ thêm bốn giờ lửa, đứng gần lửa hồi năng lượng", () => {
  const game = new Game();
  game.world.fuel = 0;
  game.player.inventory.exchange({}, { wood: 1 });
  game.player.energy = 50;
  game.player.x = game.world.fireX - Config.tileSize;
  game.player.dir = { x: 1, y: 0 };
  Interactions.interact(game);
  assert.equal(game.world.fuel, 4);
  assert.equal(game.player.inventory.count("wood"), 0);
  game.update(Config.secondsPerHour, idle);
  assert.equal(game.hour, 7);
  assert.equal(game.world.fuel, 3);
  assert.equal(game.player.energy, 55.5);
});

test("Sói cắn ban đêm, biến mất lúc bình minh", () => {
  const game = new Game();
  game.time = 21;
  game.world.fuel = 0;
  game.player.hunger = 40;
  game.enemies.wolf = { x: game.player.x + 18, y: game.player.y, cooldown: 0, face: -1 };
  game.update(0.05, idle);
  assert.equal(game.player.hp, 85);
  game.time = 30;
  game.update(0.05, idle);
  assert.equal(game.day, 2);
  assert.equal(game.enemies.wolf, null);
});

test("Hết máu thì thời gian dừng và không thể dùng đồ", () => {
  const game = new Game();
  game.player.hp = 1;
  game.player.thirst = 0;
  game.update(Config.secondsPerHour, idle);
  assert.ok(game.dead);
  const time = game.time;
  game.update(1, idle);
  Interactions.eat(game);
  assert.equal(game.time, time);
  assert.equal(game.player.inventory.count("food"), 1);
});

test("Các mã khác nhau thay đổi cả đường bờ và cụm tài nguyên", () => {
  const a = new Game(42).world.tiles.flat();
  const b = new Game(123).world.tiles.flat();
  assert.ok(a.length >= 10000);
  const changes = (type) => a.filter((tile, i) => (tile.type === type) !== (b[i].type === type)).length;
  assert.ok(changes(Tile.WATER) > 500);
  assert.ok(changes(Tile.TREE) > 500);
});

test("Đi được từ trại tới mọi vùng đất trống, đủ tài nguyên gần điểm đầu", () => {
  const { columns, rows, spawn, fire } = Config;
  for (const seed of [0, 1, 2, 17, 42, 256, 2026, 0xffffffff]) {
    const { world, player } = new Game(seed);
    assert.equal(world.blocked(player.x, player.y, Config.playerHalfSize), false);
    assert.equal(world.tiles[fire.y][fire.x].type, Tile.FIRE);
    const seen = new Set([spawn.y * columns + spawn.x]);
    const queue = [[spawn.x, spawn.y, 0]];
    const nearby = new Set();
    for (let i = 0; i < queue.length; i++) {
      const [x, y, distance] = queue[i];
      assert.ok(x > 0 && y > 0 && x < columns - 1 && y < rows - 1);
      for (const [nx, ny] of [
        [x - 1, y],
        [x + 1, y],
        [x, y - 1],
        [x, y + 1],
      ]) {
        if (world.isSolid(nx, ny)) {
          if (distance <= 7) nearby.add(world.tiles[ny][nx].type);
          continue;
        }
        const index = ny * columns + nx;
        if (seen.has(index)) continue;
        seen.add(index);
        queue.push([nx, ny, distance + 1]);
      }
    }
    for (const type of [Tile.TREE, Tile.BUSH, Tile.FIRE, Tile.WATER, Tile.ROCK]) {
      assert.ok(nearby.has(type), "Thiếu tài nguyên " + type + " trên đảo " + seed);
    }
    const open = world.tiles.flat().filter((t) => t.type === Tile.GRASS || t.type === Tile.SAND);
    assert.equal(seen.size, open.length, "Đảo " + seed);
  }
});

test("Camera bám mượt theo thời gian và chỉ duyệt ô trong vùng nhìn cộng biên", () => {
  const player = new Game(3).player;
  const a = new Camera(player),
    b = new Camera(player);
  assert.equal(a.x, player.x - Config.viewWidth / 2);
  assert.equal(a.y, player.y - Config.viewHeight / 2);
  const start = a.x;
  player.x += 120;
  player.y -= 50;
  a.follow(player, 0.05);
  b.follow(player, 0.025);
  b.follow(player, 0.025);
  assert.ok(a.x > start && a.x < start + 120);
  assert.equal(a.x, b.x);
  assert.equal(a.y, b.y);
  const { left, right, top, bottom } = a.visibleTiles();
  assert.ok(right - left <= Math.ceil(Config.viewWidth / Config.tileSize) + 3);
  assert.ok(bottom - top <= Math.ceil(Config.viewHeight / Config.tileSize) + 3);
  assert.ok(left * Config.tileSize <= a.x && right * Config.tileSize >= a.x + Config.viewWidth);
  assert.ok(top * Config.tileSize <= a.y && bottom * Config.tileSize >= a.y + Config.viewHeight);
});

test("Camera không vượt biên ở bốn góc", () => {
  const { columns, rows, tileSize, viewWidth, viewHeight } = Config;
  for (const x of [0, columns * tileSize]) {
    for (const y of [0, rows * tileSize]) {
      const camera = new Camera({ x, y });
      assert.equal(camera.x, x ? x - viewWidth : 0);
      assert.equal(camera.y, y ? y - viewHeight : 0);
      const { left, right, top, bottom } = camera.visibleTiles();
      assert.ok(left >= 0 && top >= 0 && right <= columns && bottom <= rows);
    }
  }
});

test("Túi gộp chồng, đổi vị trí và giữ nguyên số đồ khi gộp không hết", () => {
  const bag = new Inventory();
  assert.equal(bag.slots.length, 18);
  assert.ok(bag.exchange({}, { wood: 25 }));
  assert.equal(bag.slots[1].count, 20);
  assert.equal(bag.slots[2].count, 5);
  bag.move(1, 2);
  assert.equal(bag.slots[1].count, 5);
  assert.equal(bag.slots[2].count, 20);
  bag.move(1, 0);
  assert.equal(bag.held.id, "wood");
  assert.equal(bag.slots[1].id, "food");
  bag.move(0, 99);
  bag.select(9);
  assert.equal(bag.selected, 0);
  assert.equal(bag.count("wood"), 25);
  assert.equal(bag.count("food"), 1);
  assert.ok(bag.exchange({ wood: 22 }, {}));
  assert.equal(bag.count("wood"), 3);
});

test("Không đủ đá hoặc chỗ trống thì chế tạo không làm mất nguyên liệu", () => {
  const game = new Game(5);
  const bag = game.player.inventory;
  bag.exchange({}, { wood: 3 });
  assert.equal(Crafting.craft(game, "pick"), false);
  assert.equal(bag.count("wood"), 3);
  assert.equal(Crafting.craft(game, "unknown"), false);
  bag.exchange({}, { stone: 5, torch: 15 });
  const before = JSON.stringify(bag.slots);
  assert.equal(Crafting.blockedReason(bag, "axe"), "Túi đầy");
  assert.equal(Crafting.craft(game, "axe"), false);
  assert.equal(JSON.stringify(bag.slots), before);
  // Chế cuốc dùng hết gỗ, chính ô gỗ đó sẽ chứa cuốc.
  assert.ok(Crafting.craft(game, "pick"));
  assert.equal(bag.count("pick"), 1);
  assert.equal(bag.count("wood"), 0);
  assert.equal(bag.count("stone"), 3);
});

test("Túi đầy không làm mất lượt thu hoạch, cây hay độ bền", () => {
  const game = new Game(6);
  const bag = game.player.inventory;
  const tile = placeInFront(game, Tile.TREE);
  assert.ok(bag.exchange({}, { axe: 1, wood: 1, torch: 15 }));
  bag.select(1);
  Interactions.interact(game);
  assert.equal(tile.hits, 0);
  assert.equal(tile.active, true);
  assert.equal(bag.count("wood"), 1);
  assert.equal(bag.held.durability, Items.axe.durability);
  assert.equal(game.world.changingTiles.size, 0);
});

test("Chặt dở rồi dùng rìu chỉ nhận lượng gỗ còn lại và rìu hỏng ở lần cuối", () => {
  const game = new Game(2);
  const bag = game.player.inventory;
  const tile = placeInFront(game, Tile.TREE);
  Interactions.interact(game);
  assert.equal(tile.hits, 1);
  bag.exchange({}, { wood: 1, stone: 2 });
  assert.ok(Crafting.craft(game, "axe"));
  bag.select(bag.slots.findIndex((s) => s?.id === "axe"));
  Interactions.interact(game);
  assert.equal(bag.count("wood"), 2);
  assert.equal(bag.count("fiber"), 1);
  assert.equal(tile.active, false);
  assert.equal(bag.held.durability, Items.axe.durability - 1);
  bag.held.durability = 1;
  game.world.update(90, 90 / Config.secondsPerHour);
  Interactions.interact(game);
  assert.equal(bag.held, null);
  assert.equal(bag.count("wood"), 5);
  assert.equal(bag.count("fiber"), 2);
});

test("Chặt cây, nhặt đá, chế cuốc, đào than rồi làm đuốc", () => {
  const game = new Game(12);
  const bag = game.player.inventory;
  const tile = placeInFront(game, Tile.TREE);
  for (let i = 0; i < 3; i++) Interactions.interact(game);
  game.world.update(90, 90 / Config.secondsPerHour);
  tile.type = Tile.ROCK;
  Interactions.interact(game);
  assert.equal(bag.count("stone"), 2);
  assert.equal(bag.count("coal"), 0);
  assert.ok(Crafting.craft(game, "pick"));
  bag.select(bag.slots.findIndex((s) => s?.id === "pick"));
  Interactions.interact(game);
  assert.equal(bag.count("stone"), 0);
  game.world.update(75, 75 / Config.secondsPerHour);
  Interactions.interact(game);
  assert.equal(bag.count("stone"), 4);
  assert.equal(bag.count("coal"), 1);
  assert.equal(bag.held.durability, Items.pick.durability - 1);
  game.world.update(75, 75 / Config.secondsPerHour);
  tile.type = Tile.TREE;
  Interactions.interact(game);
  assert.ok(Crafting.craft(game, "torch"));
  assert.equal(bag.count("coal"), 0);
  assert.equal(bag.count("torch"), 1);
});

test("Băng chỉ tiêu hao khi bị thương, túi chỉ nâng cấp một lần", () => {
  const game = new Game(1);
  const bag = game.player.inventory;
  bag.exchange({}, { herb: 3, fiber: 4, wood: 4 });
  assert.ok(Crafting.craft(game, "bandage"));
  const index = bag.slots.findIndex((s) => s?.id === "bandage");
  Interactions.use(game, index);
  assert.equal(bag.count("bandage"), 1);
  game.player.hp = 87;
  Interactions.use(game, index);
  assert.equal(game.player.hp, 100);
  assert.equal(bag.count("bandage"), 0);
  assert.ok(Crafting.craft(game, "rope"));
  assert.ok(Crafting.craft(game, "rope"));
  assert.ok(Crafting.craft(game, "pack"));
  assert.equal(bag.slots.length, 24);
  assert.equal(bag.count("rope"), 0);
  bag.exchange({}, { rope: 2 });
  assert.equal(Crafting.craft(game, "pack"), false);
  assert.equal(bag.count("rope"), 2);
  assert.equal(bag.slots.length, 24);
});

test("Mở túi dừng thế giới, kết thúc ván không cho dùng hay chế tạo", () => {
  const game = new Game(24);
  game.paused = true;
  const bag = game.player.inventory;
  bag.exchange({}, { wood: 2, stone: 2 });
  placeInFront(game, Tile.BUSH);
  const before = JSON.stringify(game);
  game.update(30, { x: 1, y: 0, sprint: true });
  Interactions.interact(game);
  Interactions.eat(game);
  assert.equal(JSON.stringify(game), before);
  game.paused = false;
  game.player.hp = 0;
  Interactions.use(game, 0);
  assert.equal(bag.count("food"), 1);
  assert.equal(Crafting.craft(game, "axe"), false);
});
