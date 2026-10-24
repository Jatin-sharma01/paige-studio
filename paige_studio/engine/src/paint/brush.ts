// Small drawing helpers shared by characters, props and objects.
export type V = [number, number];
export const rad = (d: number) => (d * Math.PI) / 180;
export const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
export const mul = (a: V, k: number): V => [a[0] * k, a[1] * k];

export const line = (ctx: CanvasRenderingContext2D, pts: V[], color: string, width: number) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
  ctx.stroke();
};

export const shape = (ctx: CanvasRenderingContext2D, pts: V[], fill: string, stroke: string, width: number) => {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (width > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
};

export const circle = (ctx: CanvasRenderingContext2D, c: V, r: number, fill: string | null, stroke: string | null, width = 0) => {
  ctx.beginPath();
  ctx.arc(c[0], c[1], r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke && width > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
};

