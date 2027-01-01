import type { Game } from "../../core/Game";
import { region, type Weather } from "../environment/Environment";
import type { Player } from "../player/Player";
import type { World } from "../../world/World";

export function updateSurvival(
  player: Player,
  world: World,
  running: boolean,
  hours: number,
  weather: Weather = "clear",
  game?: Game,
) {
  const skills = game?.skills;
  const needs = hours * (game?.rules.needs ?? 1) * (world.sheltered(player) ? 0.75 : 1);
  player.hunger -= 3 * needs * (skills?.has("forage") ? 0.75 : 1);
  const heat = weather === "heat" ? 2 : weather === "rain" ? -1 : 0;
  const dry = weather !== "cave" && region(player) === "dry";
  player.thirst -= (4 + heat + (dry ? 1 : 0)) * needs * (skills?.has("water") ? 0.75 : 1);
  player.energy -= (1.5 + (running ? 6 : 0)) * hours;
  if (world.distanceToFire(player) < 100) player.energy += 7 * hours;
  if (player.hunger <= 0) player.hp -= 5 * hours;
  if (player.thirst <= 0) player.hp -= 8 * hours;
  if (player.energy <= 0) player.hp -= 3 * hours;
  if (player.hunger > 50 && player.thirst > 50)
    player.hp += hours * ((game?.mode === "hardcore" ? 0 : 1) + (skills?.has("heal") ? 2 : 0));
}
