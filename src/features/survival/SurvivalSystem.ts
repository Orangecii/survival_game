import { region, type Weather } from "../environment/Environment";
import type { Player } from "../player/Player";
import type { World } from "../../world/World";

export function updateSurvival(
  player: Player,
  world: World,
  running: boolean,
  hours: number,
  weather: Weather = "clear",
) {
  player.hunger -= 3 * hours;
  const heat = weather === "heat" ? 2 : weather === "rain" ? -1 : 0;
  const dry = weather !== "cave" && region(player) === "dry";
  player.thirst -= (4 + heat + (dry ? 1 : 0)) * hours;
  player.energy -= (1.5 + (running ? 6 : 0)) * hours;
  if (world.distanceToFire(player) < 100) player.energy += 7 * hours;
  if (player.hunger <= 0) player.hp -= 5 * hours;
  if (player.thirst <= 0) player.hp -= 8 * hours;
  if (player.energy <= 0) player.hp -= 3 * hours;
  if (player.hunger > 50 && player.thirst > 50) player.hp += hours;
}
