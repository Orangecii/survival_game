import { Config } from "../src/config/game.config";
import type { Game } from "../src/core/Game";
import type { TileType } from "../src/world/Tile";

export const idle = { x: 0, y: 0, sprint: false };

export function placeInFront(game: Game, type: TileType) {
  const tile = game.world.tiles[Config.spawn.y + 1][Config.spawn.x];
  tile.type = type;
  return tile;
}
