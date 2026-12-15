import gsap from "gsap";
import { Group, LatheGeometry, Mesh, TorusGeometry, Vector2 } from "three";
import { C, daylight, matte, softShadow, type Build } from "./kit";

// half of a plate seen from the side: radius and height
const SIDE = [
  [0, 0],
  [0.7, 0],
  [0.76, 0.012],
  [0.84, 0.045],
  [0.97, 0.075],
  [0.995, 0.07],
  [1, 0.055],
  [0.85, 0.015],
  [0.74, -0.045],
  [0.5, -0.05],
  [0, -0.05],
];

/** Guests: the three quotes are served on real plates, which follow the text as it rolls in. */
const plates: Build = ({ scene, host }) => {
  daylight(scene, -900, 1100, 1300, 0.7);
  const side = new LatheGeometry(
    SIDE.map(([x, y]) => new Vector2(x, y)),
    96,
  ).rotateX(Math.PI / 2);
  const set = [...host.querySelectorAll<HTMLElement>("[data-plate]")].map((el, i) => {
    const plate = new Group();
    plate.add(new Mesh(side, matte(i === 2 ? C.ink : C.paper)));
    const band = new Mesh(new TorusGeometry(0.9, 0.009, 6, 96), matte(i === 2 ? C.orchid : C.lime));
    band.position.z = 0.058;
    plate.add(band);
    const under = softShadow(0.42);
    scene.add(under, plate);
    return { el, plate, under };
  });
  return {
    frame({ t }) {
      const box = host.getBoundingClientRect();
      set.forEach(({ el, plate, under }, i) => {
        const r = el.getBoundingClientRect();
        const x = r.left + r.width / 2 - box.left - box.width / 2;
        const y = box.top + box.height / 2 - r.top - r.height / 2;
        const size = r.width / 2;
        const dx = Number(gsap.getProperty(el, "xPercent")) / 100;
        const dy = Number(gsap.getProperty(el, "yPercent")) / 100;
        plate.position.set(x, y, -size * 0.07);
        plate.scale.setScalar(size);
        // on the way in the plate stands up and turns, then it settles with a slow wobble
        plate.rotation.set(dy * 1.5 + Math.sin(t * 0.9 + i * 2) * 0.05, dx * 2.2 + Math.cos(t * 0.9 + i * 2) * 0.05, 0);
        under.position.set(x + size * 0.05, y - size * 0.08, -size * 0.2);
        under.scale.setScalar(size * 2.5);
      });
    },
  };
};
export default plates;
