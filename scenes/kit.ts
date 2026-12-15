import {
  AmbientLight,
  CanvasTexture,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  Shape,
  SRGBColorSpace,
  Texture,
  type BufferGeometry,
  type Object3D,
  type PerspectiveCamera,
  type Scene,
  type WebGLRenderer,
} from "three";

/** The logo's colours, the same values as in globals.css. */
export const C = { lime: "#8fc742", limeSoft: "#a4d069", leaf: "#6cbd45", magenta: "#ae218d", plum: "#702061", orchid: "#c567a9", ink: "#182319", paper: "#fbfaf5", mint: "#eaf3d8" };

/** One unit is one CSS pixel at z = 0, so scenes line up with the page. The camera stands this far back. */
export const EYE = 1800;

export type Kit = { scene: Scene; camera: PerspectiveCamera; renderer: WebGLRenderer; host: HTMLElement; w: number; h: number };
export type Frame = {
  /** seconds since the scene started */
  t: number;
  dt: number;
  /** 0 when the scene touches the bottom of the window, 1 when it is fully in view */
  enter: number;
  /** 0 until the scene starts to leave at the top, 1 when it is gone */
  leave: number;
};
export type Actor = { frame: (f: Frame) => void; size?: () => void; stop?: () => void };
export type Build<D = null> = (kit: Kit, data: D) => Actor | Promise<Actor>;

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const out3 = (v: number) => 1 - (1 - clamp(v)) ** 3;
export const inOut = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
/** How far `v` is between `a` and `b`, from 0 to 1. */
export const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
/** Moves towards a target at the same speed on every screen refresh rate. */
export const damp = (from: number, to: number, rate: number, dt: number) => from + (to - from) * (1 - Math.exp(-rate * dt));

export const matte = (color: string, more = {}) => new MeshLambertMaterial({ color, ...more });
export const shade = (color: string, by: number) => `#${new Color(color).multiplyScalar(by).getHexString()}`;

/** Soft daylight: surfaces that face the visitor keep their exact brand colour. */
export function daylight(scene: Scene, x = -500, y = 900, z = 1500, ambient = 0.62) {
  const sun = new DirectionalLight("#fff", Math.PI * (1 - ambient) * (Math.hypot(x, y, z) / z));
  sun.position.set(x, y, z);
  scene.add(new AmbientLight("#fff", Math.PI * ambient), sun);
  return sun;
}

/** The logo's doorway, centred on 0,0. */
export function doorShape(w: number, h: number, slant = 0.2, radius = 0.045) {
  const points: [number, number][] = [
    [-w / 2, -h / 2],
    [w / 2, -h / 2],
    [w / 2 - slant * w, h / 2],
    [-w / 2, h / 2],
  ];
  const shape = new Shape();
  const round = h * radius;
  points.forEach((p, i) => {
    const towards = (q: [number, number]) => {
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return [p[0] + ((q[0] - p[0]) / d) * round, p[1] + ((q[1] - p[1]) / d) * round] as const;
    };
    const a = towards(points[(i + 3) % 4]);
    const z = towards(points[(i + 1) % 4]);
    if (i) shape.lineTo(...a);
    else shape.moveTo(...a);
    shape.quadraticCurveTo(p[0], p[1], ...z);
  });
  shape.closePath();
  return shape;
}

/** A flat shape given thickness, centred on z = 0. */
export const solid = (shape: Shape, depth: number, bevel = 0) =>
  new ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 24 }).translate(0, 0, -depth / 2 + bevel);

/** Which part of a photo is visible when it covers a box, like object-fit: cover. */
export function cover(photo: { naturalWidth: number; naturalHeight: number }, w: number, h: number, px = 0.5, py = 0.5) {
  const image = photo.naturalWidth / photo.naturalHeight;
  const box = w / h;
  const sx = Math.min(1, box / image);
  const sy = Math.min(1, image / box);
  return { x: (1 - sx) * px, y: (1 - sy) * (1 - py), sx, sy };
}

/** Uses a photo the page has already downloaded, so 3D never fetches it twice. */
export async function photo(img: HTMLImageElement, renderer: WebGLRenderer) {
  img.loading = "eager";
  await img.decode();
  // a bitmap has the file's real size; an <img> reports the size it has on the page
  const map = new Texture(await createImageBitmap(img, { imageOrientation: "flipY" }));
  map.flipY = false;
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  map.needsUpdate = true;
  return map;
}

/** A soft round shadow for things that float above a flat background. */
export function softShadow(strength = 0.3) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const fill = g.createRadialGradient(64, 64, 34, 64, 64, 64);
  fill.addColorStop(0, `rgba(24,35,25,${strength})`);
  fill.addColorStop(1, "rgba(24,35,25,0)");
  g.fillStyle = fill;
  g.fillRect(0, 0, 128, 128);
  return new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false }));
}

/** Frees the graphics memory of everything in a scene. */
export function free(root: Object3D) {
  root.traverse((o) => {
    const mesh = o as Mesh;
    (mesh.geometry as BufferGeometry | undefined)?.dispose();
    for (const m of [mesh.material ?? []].flat()) {
      const { map } = m as MeshBasicMaterial;
      if (map?.image instanceof ImageBitmap) map.image.close();
      map?.dispose();
      m.dispose();
    }
  });
}
