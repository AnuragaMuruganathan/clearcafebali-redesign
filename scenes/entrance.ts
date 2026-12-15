import { BoxGeometry, CylinderGeometry, Group, Mesh, Path, Shape, SphereGeometry, TorusGeometry } from "three";
import { C, daylight, EYE, inOut, matte, shade, solid, span, type Build } from "./kit";

/** Visit: the cafe's round door swings open and the visitor goes through it to the photo. */
const entrance: Build = (kit) => {
  const { scene } = kit;
  daylight(scene, -700, 700, 1400, 0.58);
  const all = new Group();
  scene.add(all);

  const wall = new Shape();
  wall.moveTo(-8, -8).lineTo(8, -8).lineTo(8, 8).lineTo(-8, 8).closePath();
  const hole = new Path();
  hole.absarc(0, 0, 1, 0, Math.PI * 2, true);
  wall.holes.push(hole);
  all.add(new Mesh(solid(wall, 0.3), [matte(C.limeSoft), matte(shade(C.leaf, 0.75))]));
  const ring = new Mesh(new TorusGeometry(1.06, 0.1, 18, 80), matte(C.magenta));
  ring.position.z = 0.15;
  all.add(ring);

  const hinge = new Group();
  hinge.position.set(-0.97, 0, 0.12);
  const door = new Group();
  door.position.x = 0.97;
  door.add(new Mesh(new CylinderGeometry(0.97, 0.97, 0.1, 72).rotateX(Math.PI / 2), matte(C.plum)));
  const dark = matte(shade(C.plum, 0.6));
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.25;
    const groove = new Mesh(new BoxGeometry(0.016, 2 * Math.sqrt(0.9 - x * x), 0.012), dark);
    groove.position.set(x, 0, 0.051);
    door.add(groove);
  }
  for (const y of [-0.42, 0.42]) {
    const bar = new Mesh(new BoxGeometry(1.62, 0.12, 0.05), matte(C.orchid));
    bar.position.set(0, y, 0.07);
    door.add(bar);
  }
  const knob = new Mesh(new SphereGeometry(0.085, 24, 18), matte(C.lime));
  knob.position.set(0.66, 0, 0.12);
  door.add(knob);
  hinge.add(door);
  all.add(hinge);

  return {
    size() {
      all.scale.setScalar(Math.min(kit.w, kit.h) * 0.4);
    },
    frame({ enter }) {
      hinge.rotation.y = -2.05 * inOut(span(enter, 0.34, 0.82));
      all.position.z = (EYE + 420) * span(enter, 0.5, 0.995) ** 2.4;
      all.visible = enter < 0.997;
    },
  };
};
export default entrance;
