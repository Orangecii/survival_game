import type { Game } from "../../core/Game";
import type { ItemId } from "../../data/items";

export const quests = [
  { id: "wood", title: "Gom 3 gỗ", hint: "Đứng cạnh cây, nhấn E ba lần.", icon: "wood" },
  {
    id: "pick",
    title: "Chế cuốc đá",
    hint: "Nhặt đá phía đông nam trại. Nhấn C để chế cuốc từ 3 gỗ và 2 đá.",
    icon: "pick",
  },
  {
    id: "crop",
    title: "Thu hoạch ngô",
    hint: "B → 6 dựng luống, E gieo quả mọng và tưới. Đợi 6 giờ rồi thu hoạch.",
    icon: "corn",
  },
  {
    id: "eggs",
    title: "Lấy trứng gà",
    hint: "B → 7 dựng chuồng. Dùng E cho gà ăn ngô, quay lại sau 6 giờ.",
    icon: "egg",
  },
  {
    id: "cave",
    title: "Vào hang tinh thể",
    hint: "Tìm hình thoi xanh ngọc phía đông trên bản đồ. Mang cuốc và đuốc.",
    icon: "torch",
  },
  {
    id: "guardian",
    title: "Hạ Hộ vệ đá",
    hint: "Đào sắt để chế kiếm. Né khỏi vòng cam khi Hộ vệ giơ tay.",
    icon: "sword",
  },
  {
    id: "rescue",
    title: "Thắp đèn hiệu cứu hộ",
    hint: "Chế đèn bằng 3 tinh thể, 2 sắt và 3 gỗ. Cầm đèn, nhấn E ở trại gốc đang cháy.",
    icon: "beacon",
  },
] as const satisfies readonly { id: string; title: string; hint: string; icon: ItemId }[];
export type Quest = (typeof quests)[number]["id"];
export const badges = {
  builder: "Dựng công trình đầu tiên",
  farmer: "Thu ngô và lấy trứng",
  explorer: "Bước vào hang tinh thể",
  smith: "Rèn kiếm sắt",
  hunter: "Hạ 5 sinh vật",
  dawn: "Sống tới bình minh ngày hai",
  guardian: "Đánh bại Hộ vệ đá",
  rescued: "Phát tín hiệu cứu hộ",
};
export type Badge = keyof typeof badges;
export const badgeIds = Object.keys(badges) as Badge[];

export class Progress {
  readonly done = new Set<Quest>();
  logs = 0;
  kills = 0;
  get next() {
    return quests.find((q) => !this.done.has(q.id));
  }
  get won() {
    return this.done.has("rescue");
  }
  mark(game: Game, id: Quest) {
    if (this.done.has(id)) return;
    this.done.add(id);
    if (id === "cave") this.award(game, "explorer");
    if (id === "guardian") this.award(game, "guardian");
    if (id === "rescue") this.award(game, "rescued");
    if (this.done.has("eggs") && this.done.has("crop")) this.award(game, "farmer");
  }
  award(game: Game, id: Badge) {
    if (game.discoveries.badges.has(id)) return;
    game.discoveries.badges.add(id);
    game.discoveries.changed.emit("journey");
    game.accolade = { text: badges[id], remaining: 3 };
  }
}
