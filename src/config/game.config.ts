import { WorldConfig } from "./world.config";

export const Config = Object.freeze({
  ...WorldConfig,
  secondsPerHour: 4,
  maxStat: 100,
  playerHalfSize: 8,
  walkSpeed: 105,
  sprintMultiplier: 1.6,
  exhaustedMultiplier: 0.6,
  sprintThreshold: 5,
});
