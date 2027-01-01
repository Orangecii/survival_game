import { WorldConfig } from "../config/world.config";

export const Tile = Object.freeze({
  GRASS: 0,
  WATER: 1,
  SAND: 2,
  TREE: 3,
  BUSH: 4,
  ROCK: 5,
  FIRE: 6,
  PORTAL: 7,
  CLIFF: 8,
  IRON: 9,
  CRYSTAL: 10,
  ISLE: 11,
});

export type TileType = (typeof Tile)[keyof typeof Tile];

export interface TileState {
  type: TileType;
  shade: number;
  edge: boolean;
  active: boolean;
  regrowTime: number;
  hits: number;
  shake: number;
}

// Tọa độ trên bản đồ tính bằng ô, vị trí nhân vật và va chạm tính bằng pixel.
export function tileCenter(index: number) {
  return (index + 0.5) * WorldConfig.tileSize;
}
