"use strict";

(() => {
  const seed = new URLSearchParams(window.location.search).get("seed");
  const fixedSeed = /^\d{1,10}$/.test(seed) && Number(seed) <= 0xffffffff ? Number(seed) : undefined;
  let showMap = true;
  const canvas = document.getElementById("c");
  const updateUI = createUI(restart);
  const inventoryUI = createInventoryUI();
  const readMovement = bindKeyboard({
    onInteract: () => Interactions.interact(game),
    onEat: () => Interactions.eat(game),
    onRestart: restart,
    isPaused: () => game.paused,
    onToggleBag: inventoryUI.toggle,
    onSelect: inventoryUI.select,
    onUse: () => Interactions.use(game, game.player.inventory.selected),
    onToggleMap: () => {
      showMap = !showMap;
    },
  });

  let game;
  let draw;
  function start() {
    game = new Game(fixedSeed);
    document.getElementById("seed").textContent = game.world.seed;
    draw = createRenderer(canvas, game);
    updateUI(game);
    inventoryUI.update(game);
  }

  function restart() {
    if (game.dead) start();
  }

  let last;
  function loop(now) {
    const seconds = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    game.update(seconds, readMovement());
    if (!game.paused) {
      draw(seconds, showMap);
      updateUI(game);
    }
    inventoryUI.update(game);
    requestAnimationFrame(loop);
  }

  start();
  last = performance.now();
  requestAnimationFrame(loop);
})();
