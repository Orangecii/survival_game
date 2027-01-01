import { createAudio } from "./ui/Audio";
import type { Mode } from "./data/modes";
import "./ui/styles/game.css";
import { Game } from "./core/Game";
import { startGameLoop } from "./core/GameLoop";
import { bindKeyboard } from "./core/InputManager";
import { createBuildingUI } from "./features/building/ui/BuildingUI";
import { createInventoryUI } from "./features/inventory/ui/InventoryUI";
import { Interactions } from "./features/survival/Interactions";
import { Camera } from "./rendering/Camera";
import { createRenderer } from "./rendering/Renderer";
import { element } from "./ui/dom";
import { createMenu } from "./ui/menu/Menu";
import { createHUD } from "./ui/HUD";
import { createGuideUI } from "./ui/guide/GuideUI";
import { loadDiscoveries } from "./ui/guide/GuideProgress";
import type { Point } from "./utils/math";
import { parseSeed } from "./utils/random";

const seed = parseSeed(new URLSearchParams(window.location.search).get("seed"));
const discoveries = loadDiscoveries();

const canvas = element("c");
if (!(canvas instanceof HTMLCanvasElement)) throw new Error("Không tìm thấy Canvas của trò chơi.");

function start(surface: HTMLCanvasElement, game = new Game(seed, discoveries)) {
  const camera = new Camera(game.player);
  const renderer = createRenderer(surface, game, camera);
  element("seed").textContent = String(game.world.seed);
  updateHUD(game);
  return { game, camera, renderer, area: game.current };
}

const begin = (loaded?: Game, mode: Mode = game.mode) => {
  ({ game, camera, renderer, area } = start(canvas, loaded ?? new Game(seed, discoveries, mode)));
  inventoryUI.setGame(game);
  buildUI.bindGame();
};

const restart = () => {
  if (!game.dead) return;
  begin();
  menu.reset();
};
const updateHUD = createHUD(restart);
let { game, camera, renderer, area } = start(canvas);
const inventoryUI = createInventoryUI(game);
const worldPoint = (client: Point) => {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: camera.x + ((client.x - bounds.left) * canvas.width) / bounds.width,
    y: camera.y + ((client.y - bounds.top) * canvas.height) / bounds.height,
  };
};
const buildUI = createBuildingUI(canvas, () => game, worldPoint);
const guide = createGuideUI(
  () => game,
  (surface) => renderer.drawGuideMap(surface),
);
const menu = createMenu(() => game, begin);
const tickAudio = createAudio(() => game, menu.options);
const readMovement = bindKeyboard({
  isMenuOpen: menu.isOpen,
  onEscape: () => (menu.isOpen() ? menu.back() : menu.pause()),
  onJourney: guide.journey,
  onSkills: guide.skills,
  onRaft: () => game.voyage.toggle(game),
  onInteract: () => {
    if (game.building.mode) return buildUI.confirm();
    const storage = Interactions.interact(game);
    if (area !== game.current) {
      ({ camera, renderer, area } = start(canvas, game));
    }
    if (storage) inventoryUI.openChest(storage);
  },
  isBuilding: () => !!game.building.mode,
  onToggleBuild: buildUI.toggle,
  onSelectBuild: buildUI.selectTool,
  onEat: () => Interactions.eat(game),
  onRestart: restart,
  onAttack: () => game.combat.attack(game),
  onDodge: () => game.combat.dodge(game, readMovement()),
  isPaused: () => game.paused,
  isGuideOpen: guide.isOpen,
  onToggleGuide: guide.toggle,
  onToggleBag: inventoryUI.toggle,
  onSelect: inventoryUI.select,
  onUse: () => Interactions.use(game, game.player.inventory.selected),
  onToggleMap: menu.toggleMap,
});

canvas.addEventListener("click", (event) => {
  const client = { x: event.clientX, y: event.clientY };
  if (game.paused || game.dead) return;
  if (game.building.mode) buildUI.confirm(client);
  else game.combat.attack(game, worldPoint(client));
});

startGameLoop((seconds) => {
  game.update(seconds, readMovement());
  tickAudio(seconds);
  if (!game.paused) {
    camera.follow(game.player, seconds);
    discoveries.observe(game.enemies.animals, camera);
    renderer.draw(menu.options, buildUI.target());
    menu.update(seconds);
    updateHUD(game);
  }
});
