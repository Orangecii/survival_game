import { Config } from "../../../config/game.config";
import type { Game } from "../../../core/Game";
import { Buildings, buildingKinds } from "../../../data/buildings";
import { Items, itemEntries, type ItemAmounts } from "../../../data/items";
import { context2D } from "../../../rendering/canvas";
import { button, element } from "../../../ui/dom";
import type { Point } from "../../../utils/math";
import { itemIcon } from "../../inventory/ui/ItemIcon";
import { buildingInFront, type BuildMode } from "../BuildingSystem";
import { drawBuilding } from "./BuildingRenderer";
import "./building.css";

export function buildingIcon(kind: BuildMode) {
  const art = document.createElement("canvas");
  art.width = art.height = 96;
  art.setAttribute("aria-hidden", "true");
  const ctx = context2D(art);
  ctx.scale(3, 3);
  drawBuilding(ctx, kind, 0, 0);
  return art;
}

export function buildCost(cost: ItemAmounts, game: Game) {
  const bag = game.player.inventory;
  return itemEntries(cost)
    .map(([id, n]) => {
      const have = bag.count(id);
      return `<span class="${have >= n ? "enough" : "missing"}" title="${Items[id].name}" aria-label="${Items[id].name} ${have}/${n}">${itemIcon(id)}${have}/${n}</span>`;
    })
    .join("");
}

export function createBuildingUI(
  canvas: HTMLCanvasElement,
  getGame: () => Game,
  worldPoint: (client: Point) => Point,
) {
  const bar = element("build-bar");
  const tools = element("build-tools");
  const equipment = element("equipment");
  const opener = button("open-build");
  const modes: BuildMode[] = [...buildingKinds, "remove"];
  let cursor: Point | null = null;

  const buttons = modes.map((kind, i) => {
    const tool = document.createElement("button");
    const cost = document.createElement("small");
    const remove = kind === "remove";
    tool.dataset.build = kind;
    tool.title = remove ? "Thu lại vật liệu" : Buildings[kind].info;
    tool.innerHTML = `<kbd>${remove ? "X" : i + 1}</kbd><b>${remove ? "Tháo dỡ" : Buildings[kind].name}</b>`;
    tool.prepend(buildingIcon(kind));
    tool.append(cost);
    tool.addEventListener("click", () => select(kind));
    tools.append(tool);
    return { tool, cost, kind };
  });

  function refresh() {
    const game = getGame();
    const mode = game.building.mode;
    opener.disabled = game.dead;
    bar.hidden = !mode;
    equipment.hidden = !!mode;
    if (!mode) return;
    buttons.forEach(({ tool, cost, kind }) => {
      tool.setAttribute("aria-pressed", String(kind === mode));
      cost.innerHTML = kind === "remove" ? "Thu vật liệu" : buildCost(Buildings[kind].cost, game);
    });
    element("build-info").textContent =
      mode === "remove"
        ? "Nhấp hoặc nhấn E để thu hồi vật liệu · 1–7 để xây"
        : "Nhấp hoặc nhấn E để đặt · 1–7 chọn · X tháo · Thời gian vẫn trôi";
  }

  function select(mode: BuildMode | null) {
    const game = getGame();
    if (game.dead || game.paused) return;
    if (mode && game.world.cave) return game.say("Chỉ xây được trên mặt đảo.");
    game.building.mode = mode;
    refresh();
  }
  function toggle() {
    cursor = null;
    select(getGame().building.mode ? null : buildingKinds[0]);
  }

  function target() {
    if (!getGame().building.mode) return null;
    if (!cursor) return buildingInFront(getGame());
    const world = worldPoint(cursor);
    return { x: Math.floor(world.x / Config.tileSize), y: Math.floor(world.y / Config.tileSize) };
  }
  function confirm(client?: Point) {
    if (client) cursor = client;
    const cell = target();
    const game = getGame();
    if (cell) game.building.confirm(game, cell);
  }
  function selectTool(index: number) {
    if (index === -1) select("remove");
    else if (buildingKinds[index]) select(buildingKinds[index]);
  }
  canvas.addEventListener("pointermove", (e) => {
    if (getGame().building.mode) cursor = { x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener("pointerleave", () => {
    cursor = null;
  });
  opener.addEventListener("click", toggle);
  button("close-build").addEventListener("click", toggle);

  function bindGame() {
    const game = getGame();
    cursor = null;
    refresh();
    game.player.inventory.changed.subscribe(() => {
      if (game.building.mode) refresh();
    });
    game.ended.subscribe(refresh);
  }
  bindGame();
  return { toggle, selectTool, target, confirm, bindGame };
}
