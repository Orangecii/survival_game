import { CombatConfig } from "../config/combat.config";
import { Weapons } from "./weapons";

type ItemDefinition = {
  name: string;
  info: string;
  stack: number;
  durability?: number;
} & ({ stat: "hp" | "hunger"; gain: number } | { stat?: never; gain?: never });

const catalog = {
  rod: {
    name: "Cần câu",
    stack: 1,
    durability: 24,
    info: "Cầm cần, hướng về nước và nhấn E. Nhấn E lần nữa khi phao giật.",
  },
  net: {
    name: "Lưới cá",
    stack: 5,
    info: "Cầm lưới và nhấn E ven nước. Sau 4 giờ, nhấn E thu lưới và 3 cá.",
  },
  raft: {
    name: "Bè gỗ",
    stack: 1,
    info: "Nhấn V để dùng bè, di chuyển qua nước bằng WASD. Lên bờ và nhấn V để cất.",
  },
  fish: {
    name: "Cá biển",
    stack: 15,
    stat: "hunger",
    gain: 32,
    info: "Ăn hồi 32 điểm no hoặc đổi 2 cá lấy 1 sắt tại đảo tây bắc.",
  },
  pearl: {
    name: "Ngọc trai",
    stack: 20,
    info: "Lặn tìm ở điểm lấp lánh ngoài khơi hoặc bảo vệ trại đêm trăng máu. Dùng để chế tác.",
  },
  tonic: {
    name: "Thuốc biển",
    stack: 5,
    stat: "hp",
    gain: 70,
    info: "Hồi 70 máu. Cần Nghệ nhân và bàn chế tạo.",
  },
  relic: {
    name: "La bàn cổ",
    stack: 1,
    info: "Học từ cửa bí mật trong hang. Thay đèn hiệu tại trại gốc để dẫn đoàn người lạc về nhà.",
  },
  corn: {
    name: "Bắp ngô",
    stack: 20,
    info: "Ăn để hồi 36 điểm no hoặc cho gà ăn tại chuồng.",
    stat: "hunger",
    gain: 36,
  },
  egg: {
    name: "Trứng gà",
    stack: 10,
    info: "Thu từ chuồng gà. Nhấn F để ăn, hồi 42 điểm no.",
    stat: "hunger",
    gain: 42,
  },
  iron: {
    name: "Quặng sắt",
    stack: 20,
    info: "Dùng cuốc đá ở vỉa quặng đỏ trong hang. Dùng để rèn kiếm và chế đèn hiệu.",
  },
  crystal: {
    name: "Tinh thể",
    stack: 20,
    info: "Đào trong hang hoặc hạ Hộ vệ đá. Dùng để chế đèn hiệu cứu hộ.",
  },
  sword: {
    name: "Kiếm sắt",
    stack: 1,
    durability: 48,
    info: "Chém tất cả mục tiêu trong hình quạt phía trước, gây 38 sát thương mỗi mục tiêu.",
  },
  beacon: {
    name: "Đèn hiệu",
    stack: 1,
    info: "Cầm đèn và nhấn E bên lửa trại ban đầu khi lửa đang cháy và đã hoàn thành các nhiệm vụ.",
  },
  food: {
    name: "Quả mọng",
    stack: 10,
    info: "Ăn một quả để hồi 30 điểm no.",
    stat: "hunger",
    gain: 30,
  },
  wood: {
    name: "Gỗ",
    stack: 20,
    info: "Chặt cây lấy gỗ. Thêm một gỗ vào trại để lửa cháy thêm 4 giờ.",
  },
  stone: { name: "Đá", stack: 20, info: "Nhặt từ tảng đá để làm rìu và cuốc." },
  fiber: { name: "Sợi cây", stack: 20, info: "Đốn hết cây để lấy sợi bện dây, làm cổng và rương." },
  herb: { name: "Thảo dược", stack: 20, info: "Thu được khi hái quả. Dùng làm băng cứu thương." },
  coal: { name: "Than", stack: 20, info: "Dùng cuốc khai thác đá để lấy than làm đuốc." },
  spear: {
    name: "Giáo đá",
    stack: 1,
    durability: 24,
    info: `Đâm xa ${Weapons.spear.reach} px, gây ${Weapons.spear.damage} sát thương. Nhấn J hoặc nhấp chuột.`,
  },
  bow: {
    name: "Cung",
    stack: 1,
    durability: 32,
    info: `Bắn một mũi tên gây ${Weapons.bow.damage} sát thương. Nhấn J hoặc nhấp để ngắm.`,
  },
  arrow: { name: "Mũi tên", stack: 40, info: "Cầm cung để bắn. Cung lấy tên từ mọi ô trong túi." },
  hide: {
    name: "Da thú",
    stack: 20,
    info: "Nhặt sau khi săn thú. Dùng da và dây thừng để may giáp.",
  },
  armor: {
    name: "Giáp da",
    stack: 1,
    durability: 16,
    info: `Tự mặc khi nằm trong túi. Giảm ${CombatConfig.armorReduction * 100}% sát thương từ thú, không cộng dồn.`,
  },
  meat: { name: "Thịt sống", stack: 10, info: "Cầm thịt rồi nhấn E cạnh lửa đang cháy để nướng." },
  roast: { name: "Thịt nướng", stack: 10, info: "Ăn để hồi 50 điểm no.", stat: "hunger", gain: 50 },
  axe: {
    name: "Rìu đá",
    stack: 1,
    durability: 12,
    info: "Đốn hết một cây chỉ với một lần nhấn E.",
  },
  pick: {
    name: "Cuốc đá",
    stack: 1,
    durability: 12,
    info: "Khai thác 4 đá và 1 than mỗi lần nhấn E.",
  },
  torch: { name: "Đuốc", stack: 1, info: "Cầm trên tay để tăng gấp đôi tầm sáng ban đêm." },
  bandage: {
    name: "Băng cứu thương",
    stack: 5,
    info: "Hồi 30 máu khi bị thương.",
    stat: "hp",
    gain: 30,
  },
  rope: {
    name: "Dây thừng",
    stack: 10,
    info: "Dùng để dựng lều, làm cung, may giáp hoặc mở rộng túi.",
  },
} satisfies Record<string, ItemDefinition>;

export type ItemId = keyof typeof catalog;
export type ItemAmounts = Partial<Record<ItemId, number>>;
export const Items: Readonly<Record<ItemId, ItemDefinition>> = catalog;

export function itemEntries(items: ItemAmounts) {
  return Object.entries(items) as [ItemId, number][];
}
