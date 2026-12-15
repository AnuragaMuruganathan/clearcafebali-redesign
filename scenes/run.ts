import gsap from "gsap";
import { PerspectiveCamera, Scene, WebGLRenderer } from "three";
import { clamp, damp, EYE, free, type Build, type Kit } from "./kit";

const HEADER = 72;
// set once a device proves too slow; every scene then returns to the flat page
let weak = false;

/** Draws one scene while it is on screen. Returns a function that stops it and frees the graphics memory. */
export async function run<D>(canvas: HTMLCanvasElement, host: HTMLElement, build: Build<D>, data: D, stopped: () => boolean) {
  if (weak) throw new Error("This device is too slow for the 3D scenes");
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 40, 9000);
  camera.position.z = EYE;
  const kit: Kit = { scene, camera, renderer, host, w: 1, h: 1 };
  // sharp enough for photos, without drawing every pixel of a 3x phone screen
  let ratio = Math.min(devicePixelRatio, innerWidth < 1024 ? 1.75 : 1.5);

  const measure = () => {
    kit.w = canvas.clientWidth || 1;
    kit.h = canvas.clientHeight || 1;
    camera.aspect = kit.w / kit.h;
    camera.fov = (Math.atan(kit.h / 2 / EYE) * 360) / Math.PI;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(ratio);
    renderer.setSize(kit.w, kit.h, false);
  };
  measure();
  const actor = await build(kit, data);
  const end = () => {
    actor.stop?.();
    free(scene);
    renderer.dispose();
  };
  actor.size?.();
  await renderer.compileAsync(scene, camera);
  if (stopped()) {
    end();
    return () => {};
  }

  let seen = false;
  let resized = false;
  let enter = -1;
  let t = 0;
  let slow = 0;
  let count = 0;
  let late = 0;
  let bad = 0;
  const watch = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
  watch.observe(canvas);
  const resize = new ResizeObserver(() => (resized = true));
  resize.observe(canvas);

  const tick = (_: number, ms: number) => {
    if (weak) return lost();
    if (!seen || document.hidden) return;
    if (resized) {
      resized = false;
      measure();
      actor.size?.();
    }
    const dt = Math.min(ms, 50) / 1000;
    t += dt;
    const box = host.getBoundingClientRect();
    const want = clamp((innerHeight - box.top) / Math.min(box.height, innerHeight - HEADER));
    enter = enter < 0 ? want : damp(enter, want, 9, dt);
    if (Math.abs(want - enter) < 0.0005) enter = want;
    actor.frame({ t, dt, enter, leave: clamp((HEADER - box.top) / box.height) });
    renderer.render(scene, camera);
    if (host.dataset.stage !== "on") host.dataset.stage = "on";

    // A device that cannot keep up gets fewer pixels first, and the flat page if that is not enough.
    // Frames are counted rather than averaged, so one long pause does not make a fast device look slow.
    if (ms > 24) late++;
    if (ms > 45) bad++;
    if (++count < 30) return;
    if (late > 15 && ratio > 0.75) {
      ratio = Math.max(0.75, ratio * (bad > 20 ? 0.5 : 0.75));
      // resizing clears the canvas, so it waits until just before the next drawing
      resized = true;
      slow = 0;
    } else slow = bad > 20 ? slow + 1 : 0;
    if (slow === 3) weak = true;
    count = late = bad = 0;
  };
  const lost = () => {
    gsap.ticker.remove(tick);
    host.dataset.stage = "off";
  };
  canvas.addEventListener("webglcontextlost", lost);
  gsap.ticker.add(tick);
  return () => {
    canvas.removeEventListener("webglcontextlost", lost);
    gsap.ticker.remove(tick);
    watch.disconnect();
    resize.disconnect();
    host.dataset.stage = "off";
    end();
  };
}
