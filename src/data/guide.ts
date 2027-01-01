import { CombatConfig } from "../config/combat.config";
import { InventoryConfig } from "../config/inventory.config";
import type { AnimalKind } from "./enemies";
import { Items, type ItemId } from "./items";
import { Weapons } from "./weapons";

export const chapters = [
  { id: "controls", title: "Điều khiển" },
  { id: "skills", title: "Kỹ năng" },
  { id: "sea", title: "Hải trình" },
  { id: "journey", title: "Hành trình" },
  { id: "survival", title: "Sinh tồn" },
  { id: "inventory", title: "Túi đồ" },
  { id: "items", title: "Vật phẩm" },
  { id: "crafting", title: "Chế tạo" },
  { id: "building", title: "Xây dựng" },
  { id: "combat", title: "Chiến đấu" },
  { id: "animals", title: "Sinh vật" },
  { id: "map", title: "Bản đồ" },
  { id: "tips", title: "Mẹo chơi" },
] as const;

export type ChapterId = (typeof chapters)[number]["id"];

export const controls = [
  ["WASD / ← ↑ ↓ →", "Di chuyển"],
  ["Shift", "Giữ để chạy"],
  ["E / Space", "Tương tác, nhặt đồ"],
  ["Q", "Ăn quả trong túi"],
  ["F", "Dùng đồ đang cầm"],
  ["1–9", "Chọn ô nhanh"],
  ["P", "Học kỹ năng"],
  ["V", "Dùng hoặc cất bè"],
  ["Tab / U", "Đổi trang xây / Nâng cấp"],
  ["N", "Xem nhiệm vụ"],
  ["Esc", "Tạm dừng và lưu"],
  ["I", "Mở túi đồ"],
  ["C", "Mở bảng chế tạo"],
  ["B", "Bật hoặc tắt xây dựng"],
  ["X", "Tháo dỡ khi xây"],
  ["J", "Đánh thú gần nhất"],
  ["Chuột trái", "Đánh theo hướng nhấp"],
  ["K", "Né đòn"],
  ["M", "Ẩn hoặc hiện bản đồ"],
  ["H / Esc", "Mở sổ / Đóng bảng"],
  ["R", "Chơi lại sau khi chết"],
] as const;

interface Note {
  icon: ItemId | "pack" | "water";
  title: string;
  text: string;
}

export const notes = {
  tips: [
    {
      icon: "beacon",
      title: "Giữ lại hành trình",
      text: "Esc mở menu. Có 3 ô lưu tay và 1 ô tự lưu sau mỗi 30 giây. Xuất tệp trước khi chuyển máy. Nhấn N xem nhiệm vụ.",
    },
    {
      icon: "corn",
      title: "Làm vườn và nuôi gà",
      text: "B rồi 6 để dựng luống, 7 để dựng chuồng. Nhấn E cạnh mỗi công trình để chăm sóc và thu hoạch.",
    },
    {
      icon: "water",
      title: "Theo dõi thời tiết",
      text: "Mưa tưới luống và giảm khát. Nắng gắt làm mất nước nhanh, sương mù hạn chế tầm nhìn. Đồi khô ở phía nam cần thêm nước.",
    },
    {
      icon: "crystal",
      title: "Chuyến đi vào hang",
      text: "Cầm cuốc đá để khai thác sắt và tinh thể. Mang theo than để rèn kiếm. Đường về ở phía tây hang.",
    },
    {
      icon: "wood",
      title: "Chặt trọn cây",
      text: "Nhấn E ba lần ở cùng một cây để lấy 3 gỗ và 1 sợi cây. Cầm rìu để đốn trong một nhát.",
    },
    {
      icon: "stone",
      title: "Tìm đá ngay cạnh trại",
      text: "Từ lửa trại ban đầu, đi sang phải một ô rồi xuống hai ô. Dùng cuốc để lấy thêm than.",
    },
    {
      icon: "rope",
      title: "Dựng trại có lối ra",
      text: "Để trống một ô cho cổng. Dựng tường từ xa về gần để không bị chính bức tường chắn đường xây.",
    },
    {
      icon: "torch",
      title: "Chuẩn bị cho đêm đầu",
      text: "Trại ban đầu vừa hết củi lúc 20 giờ. Mang theo gỗ dự phòng và nhóm lửa trước khi sói đến.",
    },
    {
      icon: "spear",
      title: "Giữ khoảng cách",
      text: "Giáo có tầm đánh xa hơn cú cắn. Lùi ra sau mỗi lần đâm và chờ thanh hồi đòn đầy.",
    },
  ],
  survival: [
    {
      icon: "water",
      title: "Tìm nước",
      text: "Đi về bên trái từ điểm xuất phát. Đứng sát bờ hồ và nhấn E để uống.",
    },
    {
      icon: "food",
      title: "Hái quả",
      text: `Nhấn E cạnh bụi quả để lấy 2 quả mọng và 1 thảo dược. Nhấn Q để ăn một quả, hồi ${Items.food.gain} điểm no.`,
    },
    {
      icon: "wood",
      title: "Giữ lửa qua đêm",
      text: "Đứng gần lửa để hồi năng lượng và tránh sói. Nhấn E tại trại để thêm 1 gỗ, kéo dài lửa thêm 4 giờ.",
    },
    {
      icon: "roast",
      title: "Nướng thịt",
      text: `Cầm thịt sống, nhấn E cạnh lửa đang cháy. Chọn thịt nướng rồi nhấn F để hồi ${Items.roast.gain} điểm no.`,
    },
    {
      icon: "bandage",
      title: "Hồi máu",
      text: `Giữ độ no và nước trên 50 để tự hồi máu. Khi bị thương, cầm băng và nhấn F để hồi ${Items.bandage.gain} máu.`,
    },
  ],
  inventory: [
    {
      icon: "pack",
      title: "Sắp xếp túi",
      text: `Nhấn I để mở túi ${InventoryConfig.slots} ô. Kéo thả để đổi chỗ hoặc gộp đồ cùng loại. Chế túi mở rộng để thêm ${InventoryConfig.extraSlots} ô.`,
    },
    {
      icon: "axe",
      title: "Trang bị nhanh",
      text: "Trong túi, chọn một món rồi nhấn 1–9 để đặt lên thanh nhanh. Khi đi trên đảo, nhấn lại phím số đó để cầm món đồ.",
    },
    {
      icon: "pick",
      title: "Theo dõi độ bền",
      text: "Vạch xanh dưới dụng cụ ngắn dần sau mỗi lần dùng. Chọn món đồ trong túi để xem số lượt còn lại.",
    },
    { icon: "torch", title: "Đi đêm", text: Items.torch.info },
    {
      icon: "hide",
      title: "Khi túi đầy",
      text: "Chọn món không cần rồi nhấn Bỏ 1 để dọn chỗ. Thịt và da chưa nhặt vẫn nằm trên đất.",
    },
  ],
  combat: [
    {
      icon: "spear",
      title: "Đánh cận chiến",
      text: `Nhấn J để đánh thú gần nhất trong tầm. Tay không gây ${Weapons.fist.damage} sát thương, rìu gây ${Weapons.axe.damage} và giáo gây ${Weapons.spear.damage}.`,
    },
    {
      icon: "bow",
      title: "Bắn cung",
      text: `Nhấp chuột trái để ngắm bắn. Mỗi phát tốn 1 tên và gây ${Weapons.bow.damage} sát thương. Cây và đá có thể chắn tên.`,
    },
    { icon: "sword", title: "Kiếm sắt", text: Items.sword.info },
    { icon: "armor", title: "Giáp da", text: Items.armor.info },
    {
      icon: "meat",
      title: "Nhặt chiến lợi phẩm",
      text: "Sau khi hạ thú, đến gần túi đồ rơi và nhấn E để nhặt chiến lợi phẩm.",
    },
  ],
} satisfies Record<string, Note[]>;

export const dodgeTip = `Nhấn K để né vòng cam. Có thể đánh ngắt đòn của thú, trừ Hộ vệ đá. Né tốn ${CombatConfig.dodgeCost} năng lượng và hồi sau ${CombatConfig.dodgeCooldown.toLocaleString("vi-VN")} giây.`;

export const animalNotes = {
  raider:
    "Đột kích từ đêm 2. Sói đỏ phá tường, cổng đóng và tháp. Đêm thứ 7 và mỗi 7 đêm sau đó có ba đợt.",
  bat: "Bay nhanh qua các buồng hang. Né rồi phản công khi nó dừng lại.",
  guardian: "Bảo vệ phòng phía đông. Né khỏi vòng chấn động, đòn đánh không ngắt được cú đập.",
  rabbit: "Bỏ chạy khi bạn đến gần. Dùng cung để săn từ xa.",
  boar: "Đuổi theo nếu bạn đến quá gần hoặc đánh nó. Lùi ra khi thấy vòng cam.",
  wolf: "Săn vào ban đêm và biến mất lúc bình minh. Sói tránh lửa và mạnh dần đến ngày 8.",
} satisfies Record<AnimalKind, string>;

export const itemClues: Record<ItemId, string> = {
  rod: "Bện sợi cây lên thân gỗ.",
  net: "Bện 3 sợi cây.",
  raft: "Ghép gỗ và dây thừng.",
  fish: "Thả câu hoặc lưới ở mép nước.",
  pearl: "Tìm đốm sáng ngoài khơi.",
  tonic: "Học kỹ năng Nghệ nhân.",
  relic: "Bí mật sau cánh cửa đá.",
  corn: "Gieo quả mọng trong luống và tưới nước.",
  egg: "Cho gà ăn ngô rồi đợi 6 giờ.",
  iron: "Cầm cuốc đá tìm vỉa đỏ trong hang.",
  crystal: "Tìm vỉa xanh trong hang.",
  sword: "Chế vũ khí bằng quặng sắt, gỗ và than.",
  beacon: "Kết hợp sắt, gỗ và tinh thể để phát tín hiệu.",
  food: "Hái quả ở bụi cây.",
  wood: "Chặt một cây.",
  fiber: "Đốn hết một cây để lấy phần sợi.",
  stone: "Tìm tảng đá bên phải trại.",
  herb: "Hái một bụi quả.",
  coal: "Dùng cuốc đá khai thác đá.",
  spear: "Chế vũ khí dài từ gỗ và đá.",
  bow: "Dùng dây thừng và gỗ để chế vũ khí tầm xa.",
  arrow: "Chế đạn cho cung từ gỗ và đá.",
  hide: "Nhặt chiến lợi phẩm sau khi săn thú.",
  meat: "Nhặt thức ăn rơi ra sau khi hạ thú.",
  roast: "Nướng thịt tại lửa trại.",
  armor: "Chế đồ bảo hộ bằng da thú và dây thừng.",
  axe: "Chế dụng cụ đốn cây từ gỗ và đá.",
  pick: "Chế dụng cụ khai thác từ gỗ và đá.",
  torch: "Kết hợp than và gỗ để soi đường.",
  bandage: "Chế đồ hồi máu từ thảo dược.",
  rope: "Bện hai sợi cây trong bảng chế tạo.",
};

export const animalClues: Record<AnimalKind, string> = {
  raider: "Kẻ tấn công trong những đêm đột kích.",
  bat: "Dõi theo những đôi cánh trong hang tối.",
  guardian: "Đi sâu về phía đông trong hang. Cẩn thận với mặt đất rung chuyển.",
  rabbit: "Tìm một con vật nhỏ hay bỏ chạy trên đồng cỏ ban ngày.",
  boar: "Rời trại vào ban ngày và để mắt tới một con thú có nanh. Hãy giữ khoảng cách.",
  wolf: "Quan sát rìa vùng sáng lúc đêm xuống. Nhớ trữ củi trước khi trời tối.",
};
