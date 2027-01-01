import { CombatConfig } from "../config/combat.config";
import { Weapons } from "./weapons";

type ItemDefinition = {
  name: string;
  info: string;
  stack: number;
  durability?: number;
} & ({ stat: "hp" | "hunger"; gain: number } | { stat?: never; gain?: never });

const catalog = {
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
