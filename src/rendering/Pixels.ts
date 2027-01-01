// Bảng màu chung cho nhân vật, công trình và đạo cụ vẽ trên lưới.
const palette: Record<string, string> = {
  k: "#202535",
  b: "#513132",
  r: "#984939",
  d: "#79432c",
  m: "#b76b39",
  o: "#ef9846",
  y: "#ffce6d",
  w: "#fff3c8",
  s: "#ffbf8a",
  h: "#d07d56",
  a: "#97a5ad",
  u: "#5b687e",
  f: "#33455e",
  t: "#206371",
  e: "#36afaa",
  i: "#8af5dc",
  v: "#8f6acf",
  p: "#ed6a54",
  g: "#225942",
  l: "#419348",
  j: "#7abb51",
  n: "#b3de64",
};
export function pixels(
  ctx: CanvasRenderingContext2D,
  rows: string[],
  x: number,
  y: number,
  size = 2,
  colors: Record<string, string> = {},
) {
  const left = Math.round(x - (rows[0].length * size) / 2),
    top = Math.round(y - rows.length * size);
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let i = 0; i < row.length;) {
      const key = row[i],
        start = i++;
      while (row[i] === key) i++;
      if (key === ".") continue;
      ctx.fillStyle = colors[key] ?? palette[key];
      ctx.fillRect(left + start * size, top + r * size, (i - start) * size, size);
    }
  }
}
