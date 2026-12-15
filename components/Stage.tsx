"use client";
import { useEffect, useRef } from "react";
import type { Build } from "@/scenes/kit";

let strong: boolean | undefined;
/** Devices without a real graphics chip keep the flat version of the page. */
function canDraw() {
  if (strong === undefined) {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    const info = gl?.getExtension("WEBGL_debug_renderer_info");
    const name = gl ? String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : "software";
    strong = !/swiftshader|llvmpipe|software|basic render/i.test(name);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return strong;
}

const pageReady = () =>
  new Promise<void>((done) => {
    const rest = () => ("requestIdleCallback" in window ? requestIdleCallback(() => done(), { timeout: 1200 }) : setTimeout(done, 200));
    if (document.readyState === "complete") rest();
    else addEventListener("load", rest, { once: true });
  });

type Props<D> = { load: () => Promise<{ default: Build<D> }>; data: D; className?: string };

/**
 * A 3D scene that fills the nearest [data-stage] element. The flat version of the section stays visible until
 * the scene is ready, and for good when the visitor prefers less motion, saves data or has no graphics chip.
 * `load` must be a constant outside the component.
 */
export function Stage<D>({ load, data, className = "" }: Props<D>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const first = useRef(data);
  useEffect(() => {
    const el = canvas.current!;
    const host = el.closest<HTMLElement>("[data-stage]")!;
    const saving = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saving || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let gone = false;
    let stop = () => {};
    const near = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        await pageReady();
        if (gone || !canDraw()) return;
        try {
          const [{ run }, scene] = await Promise.all([import("@/scenes/run"), load()]);
          if (gone) return;
          stop = await run(el, host, scene.default, first.current, () => gone);
          if (gone) stop();
        } catch {
          host.dataset.stage = "off";
        }
      },
      { rootMargin: "110% 0px" },
    );
    near.observe(host);
    return () => {
      gone = true;
      near.disconnect();
      stop();
    };
  }, [load]);
  return <canvas ref={canvas} aria-hidden="true" className={`stage ${className}`} />;
}
