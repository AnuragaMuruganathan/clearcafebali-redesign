import { BoxGeometry, Color, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshStandardMaterial, PCFShadowMap, Shape, SphereGeometry, Vector2, type BufferGeometry } from "three";
import { C, clamp, daylight, inOut, matte, out3, span, type Build } from "./kit";

type Kind = "p" | "r" | "n" | "b" | "q" | "k";
type Line = [number, number][];
const BACK: Kind[] = ["r", "n", "b", "q", "k", "b", "n", "r"];
// the Italian game, one of the oldest openings
const GAME = ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5", "c2c3", "g8f6", "d2d3", "d7d6"];
const PACE = 1.7;

const vectors = (line: Line) => line.map(([x, y]) => new Vector2(x, y));
// every piece stands on the same turned foot: radius and height
const FOOT = "0,0 .36,0 .36,.07 .3,.12 .31,.17 .2,.25";
const points = (line: string) => line.split(" ").map((p) => p.split(",").map(Number)) as Line;
const turned = (line: string) => new LatheGeometry(vectors(points(`${FOOT} ${line}`)), 28);
const ball = (r: number, y: number) => new SphereGeometry(r, 22, 14).translate(0, y, 0);
const block = (w: number, h: number, d: number, y: number) => new BoxGeometry(w, h, d).translate(0, y, 0);

function pieces(): Record<Kind, BufferGeometry[]> {
  const horse = new Shape(vectors(points("-.21,0 .21,0 .2,.16 .12,.34 .2,.4 .36,.36 .4,.47 .26,.64 .1,.8 .05,.93 -.02,.8 -.16,.68 -.25,.46 -.26,.2")));
  const teeth = [0, 1, 2, 3, 4].map((i) => {
    const a = (i / 5) * Math.PI * 2;
    return new BoxGeometry(0.13, 0.12, 0.1).rotateY(-a).translate(Math.cos(a) * 0.19, 0.87, Math.sin(a) * 0.19);
  });
  return {
    p: [turned(".13,.36 .1,.5 .19,.54 .19,.58 0,.6"), ball(0.17, 0.7)],
    r: [turned(".19,.36 .17,.62 .26,.68 .26,.82 0,.82"), ...teeth],
    n: [turned(".22,.3 0,.3"), new ExtrudeGeometry(horse, { depth: 0.12, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 3 }).translate(0, 0.26, -0.06)],
    b: [turned(".14,.42 .1,.72 .2,.77 .2,.81 .1,.84 .18,.97 .14,1.12 .03,1.24 0,1.24"), ball(0.05, 1.27)],
    q: [turned(".15,.45 .11,.9 .22,.96 .22,1 .13,1.04 .25,1.32 .17,1.34 0,1.28"), ball(0.08, 1.4)],
    k: [turned(".16,.45 .12,.96 .23,1.02 .23,1.06 .14,1.1 .23,1.36 .1,1.44 0,1.45"), block(0.07, 0.26, 0.07, 1.56), block(0.2, 0.07, 0.07, 1.58)],
  };
}
const square = (name: string) => ({ x: name.charCodeAt(0) - 97 - 3.5, z: 4.5 - Number(name[1]) });

/** What's on: a chessboard where the Italian game plays itself. */
const chess: Build = (kit) => {
  const { scene, renderer } = kit;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const sun = daylight(scene, -700, 1500, 900, 0.45);
  sun.intensity = Math.PI * 0.75;
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 2;

  const table = new Group();
  scene.add(table);
  const edge = new Mesh(new BoxGeometry(8.7, 0.5, 8.7).translate(0, -0.26, 0), matte(C.plum));
  edge.receiveShadow = true;
  const tiles = new InstancedMesh(new BoxGeometry(1, 0.06, 1), matte("#ffffff"), 64);
  for (let i = 0; i < 64; i++) {
    const x = i % 8;
    const z = Math.floor(i / 8);
    tiles.setMatrixAt(i, new Matrix4().makeTranslation(x - 3.5, 0, z - 3.5));
    tiles.setColorAt(i, new Color((x + z) % 2 ? C.leaf : C.mint));
  }
  tiles.receiveShadow = true;
  table.add(edge, tiles);

  const shapes = pieces();
  const light = new MeshStandardMaterial({ color: C.paper, roughness: 0.45 });
  const dark = new MeshStandardMaterial({ color: C.plum, roughness: 0.4 });
  const set = Array.from({ length: 32 }, (_, i) => {
    const white = i < 16;
    const file = i % 8;
    const pawn = i % 16 >= 8;
    const kind = pawn ? "p" : BACK[file];
    const group = new Group();
    shapes[kind].forEach((g) => {
      const part = new Mesh(g, white ? light : dark);
      part.castShadow = part.receiveShadow = true;
      group.add(part);
    });
    // knights look across the board at the other side
    if (kind === "n") group.rotation.y = white ? Math.PI / 2 : -Math.PI / 2;
    table.add(group);
    const rank = white ? (pawn ? 2 : 1) : pawn ? 7 : 8;
    const name = `${"abcdefgh"[file]}${rank}`;
    return { group, home: square(name), name };
  });
  const moves = GAME.map((m) => {
    const from = m.slice(0, 2);
    const piece = set.find((p) => p.name === from)!;
    piece.name = m.slice(2);
    return { piece, from: square(from), to: square(m.slice(2)) };
  });
  const round = 1.2 + moves.length * PACE + 2.4;

  return {
    size() {
      const unit = Math.max(kit.w, kit.h * 0.86) / 6.6;
      table.scale.setScalar(unit);
      table.position.y = -unit * 0.75;
      const far = unit * 7;
      const view = sun.shadow.camera;
      view.left = view.bottom = -far;
      view.right = view.top = far;
      view.near = 200;
      view.far = 4200;
      view.updateProjectionMatrix();
    },
    frame({ t, enter }) {
      table.rotation.set(0.74 - enter * 0.06, -0.62 + (1 - enter) * 1.1 + Math.sin(t * 0.16) * 0.16, 0);
      const clock = t % (round + 1.6);
      set.forEach(({ group, home }, i) => {
        const fall = 1 - out3(span(enter, 0.25 + (i % 8) * 0.04, 0.7 + (i % 8) * 0.04));
        group.position.set(home.x, 0.03 + fall * 5, home.z);
      });
      moves.forEach(({ piece, from, to }, i) => {
        const go = inOut((clock - 1.2 - i * PACE) / 0.75);
        const back = inOut((clock - round) / 1.1);
        const k = clamp(go - back);
        piece.group.position.x = from.x + (to.x - from.x) * k;
        piece.group.position.z = from.z + (to.z - from.z) * k;
        piece.group.position.y += Math.sin(Math.PI * k) * 0.95;
      });
    },
  };
};
export default chess;
