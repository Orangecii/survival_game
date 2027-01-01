import type { ItemAmounts } from "./items";

export const chestSlots = 12;
export const restEnergy = 35;
export const restCost = 8;

export const Buildings = {
  wall: {
    name: "Tường gỗ",
    cost: { wood: 2 },
    info: "Chặn thú và mũi tên. Ghép nhiều đoạn để bao quanh trại.",
  },
  gate: {
    name: "Cổng gỗ",
    cost: { wood: 2, fiber: 1 },
    info: "Nhấn E để mở hoặc đóng. Thú có thể đi qua cổng mở.",
  },
  fire: {
    name: "Lửa trại",
    cost: { stone: 2, wood: 1 },
    info: "Nhấn E để thêm gỗ và nhóm lửa. Dùng để nướng thịt, hồi sức và xua sói.",
  },
  chest: {
    name: "Rương",
    cost: { wood: 3, fiber: 1 },
    info: `Nhấn E để mở rương ${chestSlots} ô. Chọn một ô để chuyển cả chồng đồ.`,
  },
  tent: {
    name: "Lều nghỉ",
    cost: { wood: 4, rope: 1 },
    info: `Nhấn E để nghỉ. Hồi tối đa ${restEnergy} năng lượng, tiêu hao ${restCost} điểm no và ${restCost} điểm nước.`,
  },
  plot: {
    name: "Luống ngô",
    cost: { wood: 1, fiber: 1 },
    info: "Nhấn E để gieo 1 quả mọng, rồi tưới bằng 6 điểm nước hoặc chờ mưa. Sau 6 giờ thu 3 bắp.",
  },
  coop: {
    name: "Chuồng gà",
    cost: { wood: 3, fiber: 2 },
    info: "Nhấn E cho gà ăn 1 bắp. Sau 6 giờ, quay lại lấy 2 trứng.",
  },
  floor: {
    name: "Sàn gỗ",
    cost: { wood: 1 },
    info: "Đặt dưới đồ đạc. Thêm mái lên sàn để trú bão.",
  },
  roof: {
    name: "Mái lá",
    cost: { fiber: 1, wood: 1 },
    info: "Cần sàn. Giảm 25% đói khát khi trú bên dưới, tránh gió bão.",
  },
  bed: {
    name: "Giường",
    cost: { wood: 3, fiber: 2 },
    info: "Nhấn E tiêu 8 no và nước để hồi 25 máu và 60 năng lượng.",
  },
  bench: {
    name: "Bàn chế tạo",
    cost: { wood: 4, stone: 2 },
    info: "Đứng cạnh bàn để chế đồ đặc biệt bằng C. Nhấn E dùng 1 đá để sửa đồ đang cầm.",
  },
  trap: {
    name: "Bẫy chông",
    cost: { wood: 2, stone: 1 },
    info: "Tự gây sát thương cho thú dữ giẫm lên. U để gia cố.",
  },
  tower: {
    name: "Tháp canh",
    cost: { wood: 5, stone: 3 },
    info: "Tự bắn thú dữ trong bán kính 5 ô. U để tăng hỏa lực.",
  },
} satisfies Record<string, { name: string; cost: ItemAmounts; info: string }>;

export type BuildingKind = keyof typeof Buildings;
export const buildingKinds = Object.keys(Buildings) as BuildingKind[];
export const buildRange = 3.5; // Tính theo ô.
