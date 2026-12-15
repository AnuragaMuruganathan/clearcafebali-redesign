import { BoxGeometry, Group, Mesh, MeshBasicMaterial } from "three";
import { C, cover, daylight, inOut, matte, photo, shade, span, type Build } from "./kit";

const COLOURS = [C.lime, C.leaf, C.magenta, C.limeSoft, C.plum, C.leaf, C.orchid, C.lime, C.magenta];
const THICK = 0.34;

/** Story: nine thick blinds turn over into one photo, and a slow wave passes through them now and then. */
const blinds: Build = async (kit) => {
  const { scene, host, renderer } = kit;
  const img = host.querySelector("img")!;
  const map = await photo(img, renderer);
  daylight(scene, 900, 300, 1400, 0.55);
  const all = new Group();
  scene.add(all);
  const slats = COLOURS.map((c) => {
    const side = matte(shade(c, 0.8));
    const front = new MeshBasicMaterial({ map });
    const mesh = new Mesh(new BoxGeometry(1, 1, 1), [side, side, side, side, front, matte(c)]);
    all.add(mesh);
    return { mesh, front };
  });
  const n = slats.length;
  return {
    size() {
      const w = kit.w / n;
      const part = cover(img, kit.w, kit.h, 0.5, 0.62);
      all.position.z = (-w * THICK) / 2;
      slats.forEach(({ mesh }, i) => {
        mesh.scale.set(w + 0.6, kit.h, w * THICK);
        mesh.position.x = (i + 0.5) * w - kit.w / 2;
        // the front of a box is its fifth side, so its corners are numbers 16 to 19
        const uv = mesh.geometry.attributes.uv;
        const corners = [
          [0, 1],
          [1, 1],
          [0, 0],
          [1, 0],
        ];
        corners.forEach(([u, v], k) => uv.setXY(16 + k, part.x + ((i + u) / n) * part.sx, part.y + v * part.sy));
        uv.needsUpdate = true;
      });
    },
    frame({ t, enter }) {
      slats.forEach(({ mesh, front }, i) => {
        const turned = inOut(span(enter, 0.12 + i * 0.045, 0.6 + i * 0.045));
        const beat = (t % 8) - 5 - i * 0.11;
        const wave = beat > 0 && beat < 1.4 ? Math.sin((beat / 1.4) * Math.PI) ** 2 * 0.42 : 0;
        const angle = Math.PI * (turned - 1) + wave * turned;
        mesh.rotation.y = angle;
        front.color.setScalar(0.72 + 0.28 * Math.max(0, Math.cos(angle * 1.4)));
      });
    },
  };
};
export default blinds;
