import {
  BufferGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  LatheGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  QuadraticBezierCurve3,
  Shape,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { SOURCES, UBUD } from "@/lib/sources";
import { C, clamp, damp, daylight, doorShape, inOut, matte, out3, shade, solid, span, type Build } from "./kit";

export type MapState = { index: number; choose: (i: number) => void };
const MID = { x: 257, y: 462 };
const TOP = 15;
// the three volcanoes north of Ubud, placed by their real position
const PEAKS = [
  { x: 408, y: 409, r: 37, h: 44 },
  { x: 350, y: 401, r: 26, h: 17 },
  { x: 234, y: 405, r: 32, h: 27 },
];
const at = (x: number, y: number, z = TOP) => new Vector3(x - MID.x, MID.y - y, z);

/** Reads the coast drawing (only M, L and C commands) straight into shapes. Asking the browser to trace it is far slower. */
function coast(d: string) {
  const shapes: Shape[] = [];
  for (const [, letter, rest] of d.matchAll(/([MLC])([^MLCZz]*)/g)) {
    const n = (rest.match(/-?[\d.]+/g) ?? []).map((v, i) => (i % 2 ? MID.y - +v : +v - MID.x));
    if (letter === "M") shapes.push(new Shape().moveTo(n[0], n[1]) as Shape);
    const shape = shapes[shapes.length - 1];
    for (let i = letter === "M" ? 2 : 0; i < n.length; i += letter === "C" ? 6 : 2) {
      if (letter === "C") shape.bezierCurveTo(n[i], n[i + 1], n[i + 2], n[i + 3], n[i + 4], n[i + 5]);
      else shape.lineTo(n[i], n[i + 1]);
    }
  }
  return shapes;
}

/** Lines at set distances from the shore, like depth lines on a sea chart. They join up and never cross. */
function depthLines(shore: Vector2[], distances: number[]) {
  const cell = 6;
  const reach = distances[distances.length - 1] + cell * 2;
  const xs = shore.map((p) => p.x);
  const ys = shore.map((p) => p.y);
  const [left, low] = [Math.min(...xs) - reach, Math.min(...ys) - reach];
  const cols = Math.ceil((Math.max(...xs) + reach - left) / cell) + 1;
  const rows = Math.ceil((Math.max(...ys) + reach - low) / cell) + 1;
  const far = new Float32Array(cols * rows);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      let best = Infinity;
      for (let i = 0; i < xs.length; i++) best = Math.min(best, (xs[i] - left - c * cell) ** 2 + (ys[i] - low - r * cell) ** 2);
      far[r * cols + c] = Math.sqrt(best);
    }
  return distances.map((level) => {
    const spots: number[] = [];
    for (let r = 0; r < rows - 1; r++)
      for (let c = 0; c < cols - 1; c++) {
        const corners = [
          [c, r],
          [c + 1, r],
          [c + 1, r + 1],
          [c, r + 1],
        ].map(([x, y]) => [x, y, far[y * cols + x] - level]);
        corners.forEach(([x, y, v], i) => {
          const [x2, y2, v2] = corners[(i + 1) % 4];
          if (v < 0 === v2 < 0) return;
          const k = v / (v - v2);
          spots.push(left + (x + (x2 - x) * k) * cell, low + (y + (y2 - y) * k) * cell, 0);
        });
      }
    return new BufferGeometry().setAttribute("position", new Float32BufferAttribute(spots, 3));
  });
}

/** Ingredients: the island as a raised map. It can be turned by hand, and each ingredient flies to Ubud. */
const island: Build<{ current: MapState }> = (kit, state) => {
  const { scene, host, camera } = kit;
  daylight(scene, -700, 900, 1100, 0.55);
  const land = new Group();
  scene.add(land);

  const top = matte(C.leaf);
  const side = matte(shade(C.lime, 0.72));
  const shapes = [...host.querySelectorAll("[data-coast] path")].flatMap((path) => coast(path.getAttribute("d")!));
  const body = new ExtrudeGeometry(shapes, { depth: TOP - 2, curveSegments: 5, bevelEnabled: true, bevelSize: 1.6, bevelThickness: 2, bevelSegments: 2 });
  land.add(new Mesh(body, [top, side]));
  const rock = matte(C.lime);
  // steep at the top and flat at the foot, with a small crater
  const slope = [1, 0.8, 0.62, 0.46, 0.33, 0.23, 0.16, 0.12].map((x, i) => new Vector2(x, (i / 7) ** 1.35));
  slope.push(new Vector2(0.05, 0.9), new Vector2(0, 0.88));
  const volcano = new LatheGeometry(slope, 40).rotateX(Math.PI / 2);
  PEAKS.forEach(({ x, y, r, h }) => {
    const peak = new Mesh(volcano, rock);
    peak.scale.set(r, r, h);
    peak.position.copy(at(x, y, TOP - 0.5));
    land.add(peak);
  });

  const shore = shapes.flatMap((shape) => shape.getPoints(6));
  const waves = depthLines(shore, [8, 16, 25, 35]).map((line) => {
    const wave = new LineSegments(line, new LineBasicMaterial({ color: C.leaf, transparent: true, depthWrite: false }));
    land.add(wave);
    return wave;
  });

  const stem = new CylinderGeometry(0.9, 0.9, 1, 8).rotateX(Math.PI / 2).translate(0, 0, 0.5);
  const head = new SphereGeometry(4.2, 20, 14);
  const pins = SOURCES.map((s) => {
    const pin = new Group();
    pin.position.copy(at(s.x, s.y));
    const post = new Mesh(stem, matte(C.paper));
    const ball = new Mesh(head, matte(C.plum));
    pin.add(post, ball);
    land.add(pin);
    return { pin, post, ball, lift: 5 };
  });
  // the cafe itself: the logo's doorway standing on the map
  const door = new Group();
  door.position.copy(at(UBUD.x, UBUD.y));
  const doorway = new Mesh(solid(doorShape(17, 27), 7, 1), matte(C.magenta));
  // leaning back a little, so it reads as a doorway from above
  doorway.rotation.x = Math.PI / 2 - 0.55;
  doorway.position.z = 12;
  door.add(doorway);
  land.add(door);

  const parcel = new Mesh(new SphereGeometry(5.4, 20, 14), matte(C.orchid));
  land.add(parcel);
  const curve = new QuadraticBezierCurve3();
  const route = new Mesh(new TubeGeometry(curve, 1, 1, 3), matte("#ffffff"));
  land.add(route);
  let shown = -1;
  let since = 0;

  const placeLabel = host.querySelector<HTMLElement>("[data-place]")!;
  const ubudLabel = host.querySelector<HTMLElement>("[data-ubud]")!;
  const spot = new Vector3();
  const onScreen = (x: number, y: number, z: number) => {
    land.updateMatrixWorld();
    spot
      .set(x - MID.x, MID.y - y, z)
      .applyMatrix4(land.matrixWorld)
      .project(camera);
    return { x: ((spot.x + 1) / 2) * kit.w, y: ((1 - spot.y) / 2) * kit.h };
  };
  const put = (el: HTMLElement, x: number, y: number, z: number) => {
    const p = onScreen(x, y, z);
    el.style.transform = `translate(${clamp(p.x, 56, kit.w - 56).toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -100%)`;
  };

  // turning the island by hand
  const turn = { by: 0, speed: 0, held: false, x: 0, moved: 0 };
  const down = (e: PointerEvent) => {
    turn.held = true;
    turn.x = e.clientX;
    turn.moved = 0;
  };
  const move = (e: PointerEvent) => {
    if (!turn.held) return;
    const dx = e.clientX - turn.x;
    if (Math.abs(dx) > 3 && !host.hasPointerCapture(e.pointerId)) host.setPointerCapture(e.pointerId);
    turn.x = e.clientX;
    turn.moved += Math.abs(dx);
    turn.speed = dx * 0.25;
    turn.by += dx * 0.006;
  };
  const up = (e: PointerEvent) => {
    if (turn.held && turn.moved < 6 && e.type === "pointerup") {
      const box = host.getBoundingClientRect();
      let best = -1;
      let near = 30;
      SOURCES.forEach((s, i) => {
        const p = onScreen(s.x, s.y, TOP + pins[i].lift);
        const d = Math.hypot(p.x - (e.clientX - box.left), p.y - (e.clientY - box.top));
        if (d < near) [best, near] = [i, d];
      });
      if (best >= 0) state.current.choose(best);
    }
    turn.held = false;
  };
  host.addEventListener("pointerdown", down);
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerup", up);
  host.addEventListener("pointercancel", up);

  return {
    stop() {
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerup", up);
      host.removeEventListener("pointercancel", up);
    },
    size() {
      land.scale.setScalar(Math.min(kit.w / 500, kit.h / 290));
    },
    frame({ t, dt, enter }) {
      const { index } = state.current;
      const source = SOURCES[index];
      if (index !== shown) {
        shown = index;
        since = 0;
        curve.v0 = at(source.x, source.y, TOP + 24);
        curve.v2 = at(UBUD.x, UBUD.y, TOP + 28);
        curve.v1 = curve.v0.clone().lerp(curve.v2, 0.5);
        curve.v1.z += 40 + curve.v0.distanceTo(curve.v2) * 0.45;
        // the curve remembers its old length until it is told to measure again
        curve.updateArcLengths();
        route.geometry.dispose();
        route.geometry = new TubeGeometry(curve, 64, 1.3, 8);
      }
      since += dt;

      const arrive = inOut(span(enter, 0.25, 1));
      if (!turn.held) {
        turn.by += turn.speed * dt;
        turn.speed = damp(turn.speed, 0, 3, dt);
        turn.by = damp(turn.by, 0, 0.5, dt);
      }
      land.rotation.set(-1.32 + arrive * 0.74, 0, (1 - arrive) * -1.1 + Math.sin(t * 0.45) * 0.07 + turn.by);
      land.position.y = (1 - arrive) * -60 - kit.h * 0.03;

      // a swell runs outwards from the beach
      waves.forEach((wave, i) => {
        wave.material.opacity = (0.85 - i * 0.15) * (0.55 + 0.45 * Math.sin(t * 1.1 - i * 1.1)) * arrive;
      });
      pins.forEach((p, i) => {
        const on = i === index;
        p.lift = damp(p.lift, on ? 24 : 5, 7, dt);
        p.ball.position.z = p.post.scale.z = p.lift;
        p.ball.material.color.set(on ? C.magenta : C.plum);
        p.ball.scale.setScalar(on ? 1.35 : 1);
      });
      const drawn = out3(since / 0.9);
      const total = route.geometry.index!.count;
      route.geometry.setDrawRange(0, Math.floor((total * drawn) / 48) * 48);
      const trip = since < 0.9 ? drawn : clamp(((since - 0.9) % 2.6) / 1.5);
      curve.getPoint(trip, parcel.position);
      parcel.scale.setScalar(Math.sin(Math.PI * clamp(trip, 0.02, 0.98)) ** 0.4);
      const landed = span(since, 0.75, 0.95) * (1 - span(since, 0.95, 1.5));
      door.scale.setScalar(1.15 + landed * 0.35);

      put(placeLabel, source.x, source.y, TOP + 36);
      put(ubudLabel, UBUD.x, UBUD.y, TOP + 46);
      placeLabel.style.opacity = ubudLabel.style.opacity = String(span(enter, 0.7, 0.95));
    },
  };
};
export default island;
