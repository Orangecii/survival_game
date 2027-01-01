import { Config } from "../../config/game.config";
import type { Point } from "../../utils/math";
export const skies = {
  clear: "Trời trong",
  rain: "Mưa rào",
  heat: "Nắng gắt",
  fog: "Sương mù",
  cave: "Dưới lòng đất",
};
export type Weather = keyof typeof skies;
// Chu kỳ dựa vào giờ và mã đảo để một ván đã lưu có đúng thời tiết khi mở lại.
export function skyAt(time: number, seed: number): Weather {
  const slot = Math.floor(time / 6),
    day = Math.floor(time / 24);
  if (slot === 1) return "clear";
  const offset = (day + seed) % 3;
  if (slot % 4 === 2) return offset === 1 ? "rain" : "heat";
  if (slot % 4 === 1) return offset === 2 ? "rain" : "clear";
  if (slot % 4 === 3) return offset === 1 ? "fog" : "rain";
  return offset === 0 ? "clear" : "fog";
}
export function biomeAt(x: number, y: number) {
  const north = y - Config.spawn.y,
    east = x - Config.spawn.x;
  if (north < -11 + 2 * Math.sin(x / 5)) return "pine";
  if (north > 12 + 3 * Math.sin(x / 7)) return "dry";
  if (east < -12 + 2 * Math.sin(y / 4)) return "grove";
  return "plain";
}
export const biomes = { pine: "Rừng thông", dry: "Đồi khô", grove: "Rừng quả", plain: "Đồng cỏ" };
export function region(point: Point) {
  return biomeAt(Math.floor(point.x / Config.tileSize), Math.floor(point.y / Config.tileSize));
}
