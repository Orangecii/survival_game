import { Config } from "../../../config/game.config";
import type { Game } from "../../../core/Game";
import { Buildings, buildingKinds } from "../../../data/buildings";
import { Items, itemEntries, type ItemAmounts } from "../../../data/items";
import { context2D } from "../../../rendering/canvas";
import { button, element } from "../../../ui/dom";
import type { Point } from "../../../utils/math";
import { itemIcon } from "../../inventory/ui/ItemIcon";
import { buildCost as materials, buildingInFront, type BuildMode } from "../BuildingSystem";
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
  if (game.mode === "sandbox") return "Miễn phí";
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
  const modes: BuildMode[] = [...buildingKinds, "upgrade", "remove"];
  let second = false;
  const next = button("next-build");
  let cursor: Point | null = null;

  const buttons = modes.map((kind, i) => {
    const tool = document.createElement("button");
    const cost = document.createElement("small");
    const remove = kind === "remove";
    tool.dataset.build = kind;
    tool.title = remove
      ? "Thu lại vật liệu"
      : kind === "upgrade"
        ? "Nâng cấp hoặc sửa chữa"
        : Buildings[kind].info;
    tool.innerHTML = `<kbd>${remove ? "X" : kind === "upgrade" ? "U" : (i % 7) + 1}</kbd><b>${remove ? "Tháo dỡ" : kind === "upgrade" ? "Nâng cấp" : Buildings[kind].name}</b>`;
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
    next.textContent = second ? "← Cơ bản (Tab)" : "Nhà & bẫy (Tab) →";
    buttons.forEach(({ tool, cost, kind }, i) => {
      const onSecondPage = i >= 7;
      tool.hidden = kind !== "remove" && second !== onSecondPage;
      tool.setAttribute("aria-pressed", String(kind === mode));
      cost.innerHTML =
        kind === "remove"
          ? game.mode === "sandbox"
            ? "Dọn ô"
            : "Thu vật liệu"
          : buildCost(materials(kind), game);
    });
    element("build-info").textContent =
      mode === "remove"
        ? "Nhấp hoặc nhấn E để tháo từng lớp"
        : mode === "upgrade"
          ? "Chọn công trình để nâng cấp hoặc sửa"
          : "Nhấp hoặc E để đặt · U nâng cấp · X tháo";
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
    second = false;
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
    else if (index === -2) {
      second = !second;
      select(buildingKinds[second ? 7 : 0]);
    } else if (index === -3) {
      second = true;
      select("upgrade");
    } else if (index >= 0 && index < (second ? 6 : 7))
      select(buildingKinds[index + (second ? 7 : 0)]);
  }
  canvas.addEventListener("pointermove", (e) => {
    if (getGame().building.mode) cursor = { x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener("pointerleave", () => {
    cursor = null;
  });
  opener.addEventListener("click", toggle);
  next.addEventListener("click", () => selectTool(-2));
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
