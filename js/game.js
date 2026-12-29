"use strict";

// Mỗi ván sở hữu toàn bộ trạng thái của nó, độc lập với Canvas và bàn phím.
class Game {
  constructor(seed) {
    this.paused = false;
    this.player = new Player();
    this.world = new World(seed);
    this.enemies = new Enemies();
    this.time = 6; // Giờ trong game, bắt đầu lúc 6 giờ sáng ngày đầu.
    this.clock = 0; // Giây thực dành cho hoạt ảnh.
    this.say("Bạn tỉnh dậy trên đảo hoang. Hãy sống sót!");
  }

  get day() {
    return Math.floor(this.time / 24) + 1;
  }

  get hour() {
    return this.time % 24;
  }

  get isNight() {
    return this.hour >= 20 || this.hour < 6;
  }

  get dead() {
    return this.player.hp <= 0;
  }

  say(text, color = "#fff") {
    this.message = { text, color, remaining: 2.6 };
  }

  update(seconds, movement) {
    if (this.paused) return;
    this.clock += seconds;
    if (this.message.remaining > 0) this.message.remaining -= seconds;
    if (this.player.drinkCooldown > 0) this.player.drinkCooldown -= seconds;
    if (this.dead) return;

    const hours = seconds / Config.secondsPerHour;
    this.time += hours;
    const running = this.player.move(this.world, movement, seconds);
    this.player.updateStats(this.world, running, hours);
    this.world.update(seconds, hours);
    this.enemies.update(this, seconds);
    this.player.clampStats();
  }
}
