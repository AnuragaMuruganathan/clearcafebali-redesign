import { CylinderGeometry, Group, Mesh, MeshBasicMaterial, ShapeGeometry } from "three";
import { C, clamp, cover, damp, daylight, doorShape, matte, photo, shade, solid, type Build } from "./kit";

export type Spin = { angle: number };
const COLOURS = [C.magenta, C.lime, C.plum, C.limeSoft, C.orchid];
const WIDE = 0.62;
const THICK = 0.036;

/** Home: solid logo doors on a turntable. They open outwards like petals as the page scrolls on. */
const doors: Build<{ current: Spin }> = async ({ scene, host, renderer }, spin) => {
  const items = [...host.querySelectorAll<HTMLElement>(".ring-item")];
  const images = items.map((el) => el.querySelector("img")!);
  const maps = await Promise.all(images.map((img) => photo(img, renderer)));
  daylight(scene, -700, 800, 1500, 0.6);

  // a door is 1 unit high and scaled, so a new window size needs no new geometry
  const shape = doorShape(WIDE, 1);
  const tilt = new Group();
  const ring = new Group();
  tilt.add(ring);
  scene.add(tilt);
  const flat = new ShapeGeometry(shape, 10);
  const body = solid(shape, THICK, 0.005);
  const petals = maps.map((map, i) => {
    const part = cover(images[i], WIDE, 1);
    const face = flat.clone();
    const uv = face.attributes.uv;
    for (let n = 0; n < uv.count; n++) uv.setXY(n, part.x + (uv.getX(n) / WIDE + 0.5) * part.sx, part.y + (uv.getY(n) + 0.5) * part.sy);
    const picture = new Mesh(face, new MeshBasicMaterial({ map }));
    picture.position.z = THICK / 2 + 0.0015;
    const leaf = new Group();
    leaf.position.y = 0.5;
    leaf.add(new Mesh(body, matte(COLOURS[i % COLOURS.length])), picture);
    const hinge = new Group();
    hinge.add(leaf);
    ring.add(hinge);
    return { hinge, picture: picture.material };
  });
  flat.dispose();

  const table = new Mesh(new CylinderGeometry(1, 1, 0.05, 72), [matte(shade(C.magenta, 0.8)), matte(C.plum), matte(C.plum)]);
  const rim = new Mesh(new CylinderGeometry(1.012, 1.012, 0.016, 72, 1, true), matte(C.orchid));
  table.position.y = -0.528;
  rim.position.y = -0.51;
  ring.add(table, rim);

  let up = 0;
  const rest = { x: 0, z: 0, h: 0 };
  return {
    size() {
      const door = items[0];
      const h = door.offsetHeight;
      const radius = (door.offsetWidth * 1.56) / h;
      const pivot = host.querySelector<HTMLElement>(".ring-3d")!;
      tilt.scale.setScalar(h);
      Object.assign(rest, { x: pivot.offsetLeft - host.clientWidth / 2, z: -door.offsetWidth * 1.5, h });
      tilt.position.y = host.clientHeight / 2 - pivot.offsetTop;
      petals.forEach(({ hinge }, i) => {
        const a = (i / petals.length) * Math.PI * 2;
        hinge.position.set(Math.sin(a) * radius, -0.5, Math.cos(a) * radius);
        hinge.rotation.set(0, a, 0, "YXZ");
      });
      table.scale.x = table.scale.z = rim.scale.x = rim.scale.z = radius * 1.12;
    },
    frame({ dt, leave }) {
      up = damp(up, 1, 2.6, dt);
      const open = Math.min(1, leave * 1.5);
      // an open ring is wider, so it steps back and aside to stay clear of the headline
      tilt.position.x = rest.x + open * rest.h * 0.42;
      tilt.position.z = rest.z - open * rest.h * 1.25;
      tilt.rotation.x = ((4 + up * 3 + open * 17) * Math.PI) / 180;
      ring.rotation.y = (spin.current.angle * Math.PI) / 180;
      table.scale.y = rim.scale.y = Math.max(0.001, up);
      petals.forEach(({ hinge, picture }, i) => {
        hinge.rotation.x = open * 0.85;
        // doors that turn away from the visitor fall into shade
        const facing = Math.cos(ring.rotation.y + (i / petals.length) * Math.PI * 2);
        picture.color.setScalar(0.7 + 0.3 * clamp(facing * 1.25));
      });
    },
  };
};
export default doors;
