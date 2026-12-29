import "./ui/styles/game.css";
import { Game } from "./core/Game";
import { startGameLoop } from "./core/GameLoop";
import { bindKeyboard } from "./core/InputManager";
import { createInventoryUI } from "./features/inventory/ui/InventoryUI";
import { Interactions } from "./features/survival/Interactions";
import { Camera } from "./rendering/Camera";
import { createRenderer } from "./rendering/Renderer";
import { element } from "./ui/dom";
import { createHUD } from "./ui/HUD";
import { parseSeed } from "./utils/random";

const seed = parseSeed(new URLSearchParams(window.location.search).get("seed"));
let showMap = true;
const canvas = element("c");
if (!(canvas instanceof HTMLCanvasElement)) throw new Error("Không tìm thấy Canvas của trò chơi.");

function start(surface: HTMLCanvasElement) {
  const game = new Game(seed);
  const camera = new Camera(game.player);
  const draw = createRenderer(surface, game, camera);
  element("seed").textContent = String(game.world.seed);
  updateHUD(game);
  return { game, camera, draw };
}

const restart = () => {
  if (!game.dead) return;
  ({ game, camera, draw } = start(canvas));
  inventoryUI.setGame(game);
};

const updateHUD = createHUD(restart);
let { game, camera, draw } = start(canvas);
const inventoryUI = createInventoryUI(game);
const readMovement = bindKeyboard({
  onInteract: () => Interactions.interact(game),
  onEat: () => Interactions.eat(game),
  onRestart: restart,
  onAttack: () => game.combat.attack(game),
  onDodge: () => game.combat.dodge(game, readMovement()),
  isPaused: () => game.paused,
  onToggleBag: inventoryUI.toggle,
  onSelect: inventoryUI.select,
  onUse: () => Interactions.use(game, game.player.inventory.selected),
  onToggleMap: () => {
    showMap = !showMap;
  },
});

canvas.addEventListener("click", (event) => {
  const rect = canvas.getBoundingClientRect();
  game.combat.attack(game, {
    x: camera.x + ((event.clientX - rect.left) * canvas.width) / rect.width,
    y: camera.y + ((event.clientY - rect.top) * canvas.height) / rect.height,
  });
});

startGameLoop((seconds) => {
  game.update(seconds, readMovement());
  if (!game.paused) {
    draw(seconds, showMap);
    updateHUD(game);
  }
});
