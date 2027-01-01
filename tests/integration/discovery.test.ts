import { afterEach, expect, test, vi } from "vitest";
import { Config } from "../../src/config/game.config";
import { Game } from "../../src/core/Game";
import { Crafting } from "../../src/features/crafting/CraftingSystem";
import { Discoveries } from "../../src/features/discovery/Discoveries";
import { createAnimal } from "../../src/features/enemies/Animal";
import { Interactions } from "../../src/features/survival/Interactions";
import { loadDiscoveries } from "../../src/ui/guide/GuideProgress";

afterEach(() => vi.unstubAllGlobals());

test("Sổ ghi đồ mới một lần, kể cả khi chế tạo lúc tạm dừng và đã dùng hết", () => {
  const game = new Game(1234);
  const book = game.discoveries;
  const changed = vi.fn();
  book.changed.subscribe(changed);
  expect(book.snapshot().items).toEqual(["food"]);
  expect(Crafting.craft(game, "spear")).toBe(false);
  expect(changed).not.toHaveBeenCalled();
  expect(Interactions.collect(game, { wood: 3, stone: 1 })).toBe(true);
  game.paused = true;
  expect(Crafting.craft(game, "spear")).toBe(true);
  game.player.inventory.select(1);
  expect(game.player.inventory.count("wood")).toBe(0);
  expect(book.snapshot().items).toEqual(["food", "wood", "stone", "spear"]);
  expect(changed.mock.calls).toEqual([["items"], ["items"]]);
});

test("Nhặt đồ thất bại do túi đầy không mở khóa kiến thức", () => {
  const game = new Game(1234);
  game.player.inventory.exchange({}, { torch: 17 });
  expect(Interactions.collect(game, { meat: 1, hide: 1 })).toBe(false);
  expect(game.discoveries.snapshot().items).toEqual(["food", "torch"]);
});

test("Chỉ ghi nhận thú sống trong khung nhìn khi camera di chuyển", () => {
  const book = new Discoveries();
  const changed = vi.fn();
  book.changed.subscribe(changed);
  const camera = { x: 200, y: 300 };
  const animals = [
    createAnimal("rabbit", camera.x, camera.y),
    createAnimal("boar", camera.x + Config.viewWidth, camera.y + 40),
    createAnimal("wolf", camera.x + 80, camera.y + Config.viewHeight),
    { ...createAnimal("wolf", camera.x + 60, camera.y + 50), hp: 0 },
  ];
  book.observe(animals, camera);
  book.observe(animals, camera);
  expect(book.snapshot().animals).toEqual(["rabbit"]);
  book.observe(animals, { ...camera, x: camera.x + 1 });
  expect(book.snapshot().animals).toEqual(["rabbit", "boar"]);
  expect(changed.mock.calls).toEqual([["animals"], ["animals"]]);
});

test("Nạp sổ bỏ mục lạ và trùng, giữ khám phá sau khi tải lại nhưng tạo túi mới", () => {
  let saved = JSON.stringify({
    items: ["bogus", "food", "food", null],
    animals: ["wolf", "ghost"],
  });
  vi.stubGlobal("localStorage", {
    getItem: () => saved,
    setItem: (_: string, value: string) => {
      saved = value;
    },
  });
  const game = new Game(1234, loadDiscoveries());
  expect(game.discoveries.snapshot()).toEqual({ items: ["food"], animals: ["wolf"] });
  Interactions.collect(game, { fiber: 1, wood: 3 });
  const next = new Game(5, loadDiscoveries());
  expect(next.discoveries.snapshot()).toEqual({
    items: ["food", "fiber", "wood"],
    animals: ["wolf"],
  });
  expect(next.player.inventory.count("wood")).toBe(0);
});

test("Sổ vẫn hoạt động giữa các ván trong cùng trang khi dữ liệu hỏng hoặc bị chặn lưu", () => {
  vi.stubGlobal("localStorage", {
    getItem: () => "{",
    setItem: () => {
      throw new Error("Bộ nhớ đầy");
    },
  });
  const book = loadDiscoveries();
  const game = new Game(1234, book);
  Interactions.collect(game, { fiber: 1 });
  const next = new Game(1234, book);
  expect(next.discoveries.snapshot()).toEqual({ items: ["food", "fiber"], animals: [] });
});
