"use strict";

class Player {
  constructor() {
    this.x = tileCenter(Config.spawn.x);
    this.y = tileCenter(Config.spawn.y);
    this.dir = { x: 0, y: 1 };
    this.moving = false;
    this.walk = 0;

    this.hp = Config.maxStat;
    this.hunger = Config.maxStat;
    this.thirst = Config.maxStat;
    this.energy = Config.maxStat;
    this.inventory = new Inventory();
    this.drinkCooldown = 0;
  }

  clampStats() {
    for (const key of ["hp", "hunger", "thirst", "energy"]) {
      this[key] = Math.max(0, Math.min(Config.maxStat, this[key]));
    }
  }

  move(world, { x, y, sprint }, seconds) {
    this.moving = x !== 0 || y !== 0;
    if (!this.moving) return false;

    const length = Math.hypot(x, y);
    this.dir = { x: x / length, y: y / length };
    const running = sprint && this.energy > 5;
    const pace = running ? 1.6 : 1;
    const speed = 105 * pace * (this.energy <= 0 ? 0.6 : 1);
    world.move(this, this.dir.x * speed * seconds, this.dir.y * speed * seconds, Config.playerHalfSize);
    this.walk += seconds * pace;
    return running;
  }

  updateStats(world, running, hours) {
    this.hunger -= 3 * hours;
    this.thirst -= 4 * hours;
    this.energy -= (1.5 + (running ? 6 : 0)) * hours;
    if (world.fireLit && world.distanceToFire(this) < 100) this.energy += 7 * hours;
    if (this.hunger <= 0) this.hp -= 5 * hours;
    if (this.thirst <= 0) this.hp -= 8 * hours;
    if (this.energy <= 0) this.hp -= 3 * hours;
    if (this.hunger > 50 && this.thirst > 50) this.hp += hours;
  }
}
