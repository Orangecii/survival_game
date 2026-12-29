export function context2D(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Trình duyệt không hỗ trợ Canvas 2D.");
  return ctx;
}

export function ellipse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  rotation = 0,
) {
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, rotation, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}
