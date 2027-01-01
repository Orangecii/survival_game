export const modes = {
  easy: {
    name: "Dễ",
    info: "Nhu cầu và sát thương giảm 40%. Đột kích nhẹ hơn.",
    needs: 0.6,
    damage: 0.6,
    wave: -1,
  },
  normal: {
    name: "Thường",
    info: "Sinh tồn tiêu chuẩn. Đột kích từ đêm thứ hai.",
    needs: 1,
    damage: 1,
    wave: 0,
  },
  hardcore: {
    name: "Hardcore",
    info: "Đói khát nhanh hơn 35%, sát thương tăng 50%, thêm kẻ địch, không tự hồi máu.",
    needs: 1.35,
    damage: 1.5,
    wave: 1,
  },
  sandbox: {
    name: "Sandbox",
    info: "Bất tử, no đủ, chế tạo và xây dựng miễn phí. Mọi công thức đều mở.",
    needs: 0,
    damage: 0,
    wave: 0,
  },
};
export type Mode = keyof typeof modes;
export const modeIds = Object.keys(modes) as Mode[];
