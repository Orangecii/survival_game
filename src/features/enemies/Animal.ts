import { Species, type AnimalKind, type SpeciesDefinition } from "../../data/enemies";
import type { Point } from "../../utils/math";

export interface Animal extends Point, SpeciesDefinition {
  kind: AnimalKind;
  maxHp: number;
  face: number;
  state: "idle" | "flee" | "roam" | "guard" | "chase" | "attack";
  goal: Point | null;
  timer: number;
  alert: number;
  cooldown: number;
  warning: number;
  hit: number;
  repath: number;
  path: Point[];
  walk: number;
}

export function createAnimal(kind: AnimalKind, x: number, y: number, day = 1): Animal {
  const spec = Species[kind];
  const level = kind === "wolf" ? Math.min(day - 1, 7) : 0;
  const hp = spec.hp + level * 5;
  return {
    ...spec,
    kind,
    x,
    y,
    hp,
    maxHp: hp,
    attack: spec.attack + level,
    speed: spec.speed + level * 2,
    face: 1,
    state: "idle",
    goal: null,
    timer: 0,
    alert: 0,
    cooldown: 0,
    warning: 0,
    hit: 0,
    repath: 0,
    path: [],
    walk: 0,
  };
}
