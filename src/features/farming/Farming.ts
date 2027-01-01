import type { Game } from "../../core/Game";
import type { Structure } from "../building/Structure";
export type Farm = Extract<Structure, { kind: "plot" | "coop" }>;
export const growTime = 6;
export function grow(farm: Farm, hours: number, rain: boolean) {
  if (farm.stage === "dry" && rain) farm.stage = "growing";
  if (farm.stage !== "growing") return;
  farm.hours = Math.min(growTime, farm.hours + hours);
  if (growTime - farm.hours < 1e-8) {
    farm.hours = growTime;
    farm.stage = "ready";
  }
}
export function farmHint(farm: Farm) {
  const crop = farm.kind === "plot";
  switch (farm.stage) {
    case "empty":
      return crop ? "Gieo hạt (1 quả mọng)" : "Cho gà ăn (1 bắp ngô)";
    case "dry":
      return "Tưới (−6 nước) hoặc chờ mưa";
    case "growing":
      return (
        (crop ? "Ngô chín" : "Gà đẻ trứng") +
        " sau " +
        Math.ceil((growTime - farm.hours) * 60) +
        " phút"
      );
    case "ready":
      return crop ? "Thu 3 bắp ngô" : "Lấy 2 trứng";
  }
}
export function tend(game: Game, farm: Farm) {
  const p = game.player,
    bag = p.inventory,
    crop = farm.kind === "plot";
  switch (farm.stage) {
    case "empty":
      if (!bag.exchange(crop ? { food: 1 } : { corn: 1 }, {}))
        return game.say(crop ? "Hái quả mọng để gieo hạt." : "Thu hoạch ngô để cho gà ăn.");
      farm.stage = crop && game.weather !== "rain" ? "dry" : "growing";
      return game.say(
        farm.stage === "dry" ? "Đã gieo hạt. Nhấn E để tưới hoặc chờ mưa." : farmHint(farm),
      );
    case "dry":
      if (p.thirst <= 6) return game.say("Uống thêm nước trước khi tưới.");
      p.thirst -= 6;
      farm.stage = "growing";
      return game.say("Đã tưới. Ngô sẽ chín sau 6 giờ.");
    case "growing":
      return game.say(farmHint(farm));
    case "ready":
      if (!bag.exchange({}, crop ? { corn: 3 } : { egg: 2 }))
        return game.say("Túi đầy. Dọn chỗ rồi quay lại.");
      game.skills.gain(game, 10);
      game.progress.mark(game, crop ? "crop" : "eggs");
      game.say(crop ? "+3 bắp ngô · Dùng để ăn hoặc nuôi gà." : "+2 trứng gà · F để ăn.");
      farm.stage = "empty";
      farm.hours = 0;
  }
}
