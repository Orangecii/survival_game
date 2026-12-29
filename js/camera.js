"use strict";

class Camera {
  constructor(player) {
    this.offsetX = this.offsetY = 0;
    this.follow(player, Infinity);
  }

  follow(player, seconds) {
    const { columns, rows, tileSize, viewWidth, viewHeight } = Config;
    const goalX = Math.max(0, Math.min(player.x - viewWidth / 2, columns * tileSize - viewWidth));
    const goalY = Math.max(0, Math.min(player.y - viewHeight / 2, rows * tileSize - viewHeight));

    // Nội suy theo thời gian thực, chỉ làm tròn khi vẽ để tránh rung hình.
    const weight = 1 - Math.exp(-12 * seconds);
    this.offsetX += (goalX - this.offsetX) * weight;
    this.offsetY += (goalY - this.offsetY) * weight;
    this.x = Math.round(this.offsetX);
    this.y = Math.round(this.offsetY);
  }

  visibleTiles() {
    // Chừa một ô cho bóng và tán cây vươn ra ngoài ô gốc.
    const { columns, rows, tileSize, viewWidth, viewHeight } = Config;
    return {
      left: Math.max(0, Math.floor(this.x / tileSize) - 1),
      top: Math.max(0, Math.floor(this.y / tileSize) - 1),
      right: Math.min(columns, Math.ceil((this.x + viewWidth) / tileSize) + 1),
      bottom: Math.min(rows, Math.ceil((this.y + viewHeight) / tileSize) + 1),
    };
  }
}
