/**
 * The Clear Cafe doorway: the tapered, round-cornered outline of the logo.
 * Straight left side, short top, right side leaning out to a wide base.
 */
type Box = { x: number; y: number; w: number; h: number };
type DoorOptions = {
  /** width / height of the element the path will clip, so corners stay round */
  ratio: number;
  /** how far the top right corner is pulled in, as a share of the width */
  slant?: number;
  /** corner radius as a share of the height */
  radius?: number;
  /** place the door inside part of the element (0-1 units) */
  box?: Box;
};

export function doorPath({ ratio, slant = 0.24, radius = 0.07, box = { x: 0, y: 0, w: 1, h: 1 } }: DoorOptions): string {
  const W = ratio * box.w;
  const H = box.h;
  const corners: [number, number][] = [
    [0, 0],
    [W * (1 - slant), 0],
    [W, H],
    [0, H],
  ];
  const r = Math.min(radius, W / 3, H / 3);
  const out: string[] = [];
  const put = (x: number, y: number) => {
    return `${(box.x + x / ratio).toFixed(4)} ${(box.y + y).toFixed(4)}`;
  };
  corners.forEach((c, i) => {
    const prev = corners[(i + 3) % 4];
    const next = corners[(i + 1) % 4];
    const towards = (to: [number, number]) => {
      const dx = to[0] - c[0];
      const dy = to[1] - c[1];
      const len = Math.hypot(dx, dy) || 1;
      return put(c[0] + (dx / len) * r, c[1] + (dy / len) * r);
    };
    out.push(`${i === 0 ? "M" : "L"}${towards(prev)} Q${put(c[0], c[1])} ${towards(next)}`);
  });
  return `${out.join(" ")} Z`;
}
