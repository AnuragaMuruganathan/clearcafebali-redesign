import { BufferAttribute, BufferGeometry, Color, DoubleSide, InstancedMesh, Matrix4, Mesh, MeshLambertMaterial, Object3D, Path, Shape } from "three";
import { C, daylight, doorShape, EYE, matte, shade, solid, type Build } from "./kit";

const GATES = [C.lime, C.magenta, C.leaf, C.plum, C.limeSoft];
const STEP = 560;

/** A marigold like the ones laid out around the cafe: a ball of short, ruffled petals. */
function marigold() {
  const spots: number[] = [];
  const tints: number[] = [];
  const sides: number[] = [];
  const inner = new Color("#ffd61f");
  const outer = new Color("#ffa408");
  const colour = new Color();
  const rings = 7;
  for (let r = 0; r < rings; r++) {
    const k = r / (rings - 1);
    // 0 points straight up, and the last ring curls under, so it is a ball from every side
    const lean = 0.12 + k * 2.5;
    const n = 4 + Math.round(8 * Math.sin(lean));
    const length = 0.86 + 0.14 * Math.sin(lean);
    for (let i = 0; i < n; i++) {
      const a = ((i + (r % 2) / 2) / n) * Math.PI * 2 + r * 0.4;
      const wide = (Math.PI / n) * 1.5;
      const long = length * (0.92 + 0.08 * Math.sin(i * 5.1 + r));
      const point = (along: number, round: number, tip = 0) => {
        const l = lean + tip;
        return [Math.cos(a + round) * Math.sin(l) * long * along, Math.cos(l) * long * along * 0.85, Math.sin(a + round) * Math.sin(l) * long * along];
      };
      const base = point(0, 0);
      const edge = [point(0.92, -wide, 0.05), point(1, -wide * 0.4, -0.06), point(0.95, 0, 0.03), point(1, wide * 0.4, -0.06), point(0.92, wide, 0.05)];
      for (let e = 0; e < 4; e++) {
        for (const p of [base, edge[e], edge[e + 1]]) {
          const deep = p === base;
          spots.push(...p);
          // rounded shading, as if the flower were one soft ball
          const size = Math.hypot(p[0], p[1], p[2]) || 1;
          sides.push(p[0] / size, (p[1] + 0.02) / size, p[2] / size);
          colour.lerpColors(inner, outer, deep ? 1 : k * 0.85).multiplyScalar(deep ? 0.55 : e % 2 ? 1.5 : 1.3);
          tints.push(colour.r, colour.g, colour.b);
        }
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(spots), 3));
  g.setAttribute("color", new BufferAttribute(new Float32Array(tints), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(sides), 3));
  return g;
}

/** Garden: the visitor passes through a row of logo doorways into the photo, where marigolds fall. */
const garden: Build = (kit) => {
  const { scene } = kit;
  daylight(scene, -600, 700, 1500, 0.66);
  const gates = GATES.map((c) => {
    const wall = new Shape();
    wall.moveTo(-6, -6).lineTo(6, -6).lineTo(6, 6).lineTo(-6, 6).closePath();
    wall.holes.push(new Path(doorShape(0.64, 1, 0.2, 0.05).getPoints(10)));
    const gate = new Mesh(solid(wall, 0.16), [matte(c), matte(shade(c, 0.7))]);
    scene.add(gate);
    return gate;
  });

  const count = innerWidth < 1024 ? 7 : 13;
  const flowers = new InstancedMesh(marigold(), new MeshLambertMaterial({ vertexColors: true, side: DoubleSide, emissive: "#ff9a1a", emissiveIntensity: 0.12 }), count);
  flowers.frustumCulled = false;
  scene.add(flowers);
  // the golden ratio spreads them evenly without looking like a grid
  const seeds = Array.from({ length: count }, (_, i) => ({ x: (i * 0.618 + 0.1) % 1, y: (i * 0.377) % 1, z: (i * 0.755) % 1, spin: 0.35 + ((i * 0.29) % 0.5), size: 24 + ((i * 7) % 5) * 5 }));
  const dummy = new Object3D();
  const hidden = new Matrix4().makeScale(0, 0, 0);

  return {
    frame({ t, enter }) {
      const size = Math.min(kit.h * 0.6, kit.w * 0.7);
      const travel = (EYE + 260 + STEP * (GATES.length - 1)) * enter ** 1.7;
      gates.forEach((gate, i) => {
        gate.position.set(0, -kit.h * 0.03, travel - i * STEP);
        gate.scale.setScalar(size);
        gate.visible = gate.position.z < EYE - 20 && enter < 1;
      });
      seeds.forEach((s, i) => {
        if (enter < 0.35) return flowers.setMatrixAt(i, hidden);
        const z = -420 + s.z * 760;
        const room = (EYE - z) / EYE;
        const fall = (s.y + t * (0.028 + s.spin * 0.03)) % 1;
        dummy.position.set((s.x - 0.5) * kit.w * room + Math.sin(t * s.spin + i) * 22, (0.56 - fall * 1.12) * kit.h * room, z);
        dummy.rotation.set(t * s.spin + i, t * s.spin * 0.7, i + Math.sin(t * 0.6 + i) * 0.5);
        dummy.scale.setScalar(s.size);
        dummy.updateMatrix();
        flowers.setMatrixAt(i, dummy.matrix);
      });
      flowers.instanceMatrix.needsUpdate = true;
    },
  };
};
export default garden;
