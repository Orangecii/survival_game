import type { Game } from "../../core/Game";
export const branches = [
  {
    title: "Sinh tồn",
    nodes: [
      ["forage", "Tiết thực", "Giảm 25% tốc độ đói."],
      ["water", "Giữ nước", "Giảm 25% tốc độ khát."],
      ["heal", "Dưỡng sức", "Thêm 2 máu mỗi giờ khi no và đủ nước."],
    ],
  },
  {
    title: "Chiến đấu",
    nodes: [
      ["power", "Sức mạnh", "Tăng 25% sát thương vũ khí."],
      ["critical", "Chí mạng", "20% cơ hội gây sát thương gấp đôi."],
      ["agile", "Nhanh nhẹn", "Giảm 40% thời gian chờ né."],
    ],
  },
  {
    title: "Chế tạo",
    nodes: [
      ["thrift", "Thợ mộc", "Giảm 1 gỗ với công thức dùng từ 2 gỗ."],
      ["care", "Bảo dưỡng", "Cứ 3 lần dùng dụng cụ hoặc vũ khí được miễn 1 lần hao mòn."],
      ["master", "Nghệ nhân", "Mở công thức thuốc biển tại bàn chế tạo."],
    ],
  },
] as const;
export type Talent = (typeof branches)[number]["nodes"][number][0];
export const talents = branches.flatMap((b) => b.nodes.map((n) => n[0]));
export const levelCost = 40;
export class Skills {
  xp = 0;
  uses = 0;
  readonly learned = new Set<Talent>();
  get level() {
    return 1 + Math.min(talents.length, Math.floor(this.xp / levelCost));
  }
  get points() {
    return this.level - 1 - this.learned.size;
  }
  has(id: Talent) {
    return this.learned.has(id);
  }
  gain(game: Game, amount: number) {
    const before = this.level;
    this.xp += amount;
    if (this.level > before)
      game.accolade = { text: `Cấp ${this.level} · P để học kỹ năng`, remaining: 3 };
  }
  canLearn(id: Talent) {
    return (
      this.points > 0 &&
      !this.has(id) &&
      branches.some((b) =>
        b.nodes.some(([key], i) => key === id && (!i || this.has(b.nodes[i - 1][0]))),
      )
    );
  }
  learn(id: Talent) {
    if (!this.canLearn(id)) return false;
    this.learned.add(id);
    return true;
  }
  shouldWear() {
    return !this.has("care") || ++this.uses % 3 !== 0;
  }
}
