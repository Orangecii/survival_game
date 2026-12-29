"use strict";

class Enemies {
  constructor() {
    this.wolf = null;
    this.wolfTimer = 8;
  }

  update(game, seconds) {
    if (!game.isNight) {
      this.wolf = null;
      this.wolfTimer = 6;
      return;
    }

    this.wolfTimer -= seconds;
    if (!this.wolf && this.wolfTimer <= 0) {
      this.spawnWolf(game);
      this.wolfTimer = 14 + Math.random() * 10;
    }
    if (this.wolf) this.moveWolf(game, seconds);
  }

  spawnWolf(game) {
    const { world, player } = game;
    // Giữ sói trong vùng lân cận ngay cả khi người chơi ở xa trại.
    for (let i = 0; i < 40; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 270 + Math.random() * 150;
      const x = player.x + Math.cos(angle) * radius;
      const y = player.y + Math.sin(angle) * radius;
      if (world.blocked(x, y, 10)) continue;
      this.wolf = { x, y, cooldown: 0, face: 1 };
      game.say("🐺 Có tiếng sói tru...", "#ffb3b3");
      break;
    }
  }

  moveWolf(game, seconds) {
    const { world, player } = game;
    const wolf = this.wolf;
    const nearFire = world.fireLit && world.distanceToFire(wolf) < Config.safeRadius;
    const playerSafe = world.fireLit && world.distanceToFire(player) < Config.safeRadius - 20;
    let dx = player.x - wolf.x;
    let dy = player.y - wolf.y;
    let speed = 72;
    if (nearFire || playerSafe) {
      dx = wolf.x - world.fireX;
      dy = wolf.y - world.fireY;
      speed = nearFire ? 95 : 60;
    }
    const length = Math.hypot(dx, dy) || 1;
    if (Math.abs(dx) > 1) wolf.face = dx > 0 ? 1 : -1;
    world.move(wolf, (dx / length) * speed * seconds, (dy / length) * speed * seconds, 9);

    if (wolf.cooldown > 0) wolf.cooldown -= seconds;
    const distance = Math.hypot(player.x - wolf.x, player.y - wolf.y);
    if (distance < 22 && wolf.cooldown <= 0) {
      player.hp -= 15;
      wolf.cooldown = 1.5;
      game.say("🐺 Sói cắn bạn! -15 máu", "#ff6b6b");
      const pushX = ((player.x - wolf.x) / (distance || 1)) * 26;
      const pushY = ((player.y - wolf.y) / (distance || 1)) * 26;
      world.move(player, pushX, pushY, Config.playerHalfSize);
    }
  }
}
