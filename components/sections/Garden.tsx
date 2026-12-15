"use client";
import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { doorPath } from "@/lib/shape";
import { useAutoAdvance } from "@/lib/use-auto-advance";
import { EASE } from "../MotionSettings";
import { Photo } from "../Photo";
import { Rise } from "../Rise";
import { Stage } from "../Stage";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const SCENE = () => import("@/scenes/garden");
const CLOSED = doorPath({ ratio: 1.15, slant: 0.24, radius: 0.05, box: { x: 0.27, y: 0.16, w: 0.5, h: 0.84 } });
const OPEN = doorPath({ ratio: 1.15, slant: 0, radius: 0.0001, box: { x: -0.01, y: -0.01, w: 1.02, h: 1.02 } });

const VIEWS = [
  { id: "garden-night-wide", alt: "The garden at night, with hanging vines, stone planters and marigolds" },
  { id: "garden-above", alt: "Planters and the wooden deck seen from above" },
  { id: "guru-wall", alt: "The guru wall, with painted portraits on woven bamboo" },
];
const COLUMNS = [
  [
    { id: "floor-seating", alt: "Guests on floor cushions at low wooden tables" },
    { id: "spiral-stairs", alt: "A waitress carrying two dishes up the spiral staircase" },
    { id: "wings-mural", alt: "A guest in front of the painted wings mural" },
  ],
  [
    { id: "entrance-garden", alt: "The entrance garden with its monkey mural and hanging lamp" },
    { id: "ganesha", alt: "Ganesha statue with a marigold garland" },
    { id: "evening-bamboo", alt: "Evening light through the bamboo, with the dining floors behind", wide: true },
  ],
];

/** The doorway widens as you arrive, then the garden changes behind it. Two columns of photos drift past. */
export function Garden() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [view, setView] = useAutoAdvance(VIEWS.length, 4200, stage);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const scrollTrigger = { trigger: root.current, start: "top 72%", end: "top 10%", scrub: 0.4 };
        gsap.fromTo("#garden-door path", { attr: { d: CLOSED } }, { attr: { d: OPEN }, ease: "none", scrollTrigger });
        const drift = gsap.utils.toArray<HTMLElement>("[data-drift]").map((el, i) => gsap.fromTo(el, { yPercent: i ? -50 : 0 }, { yPercent: i ? 0 : -50, duration: 34, ease: "none", repeat: -1, paused: true }));
        ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: (s) => drift.forEach((d) => (s.isActive ? d.play() : d.pause())),
          // scrolling hurries the columns along, then they settle
          onUpdate: (s) => drift.forEach((d) => gsap.fromTo(d, { timeScale: 1 + Math.min(5, Math.abs(s.getVelocity()) / 350) }, { timeScale: 1, duration: 1.4, overwrite: true })),
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="garden" className="screen relative grid overflow-clip bg-lime lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] lg:gap-[5px]">
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id="garden-door" clipPathUnits="objectBoundingBox">
            <path d={OPEN} />
          </clipPath>
        </defs>
      </svg>
      <div ref={stage} data-stage="" className="relative h-[34rem] overflow-clip bg-leaf lg:h-full">
        <div className="gate absolute inset-0 isolate overflow-hidden" style={{ clipPath: "url(#garden-door)" }}>
          <AnimatePresence initial={false}>
            <motion.div
              key={VIEWS[view].id}
              className="absolute inset-0"
              initial={{ clipPath: "polygon(50% 100%, 50% 100%, 56% 100%, 50% 100%)" }}
              animate={{ clipPath: "polygon(-60% -10%, 130% -10%, 170% 110%, -60% 110%)", zIndex: 1 }}
              exit={{ zIndex: 0, opacity: 0.99, transition: { duration: 1 } }}
              transition={{ duration: 1, ease: EASE }}
            >
              <Photo id={VIEWS[view].id} alt={VIEWS[view].alt} sizes="(min-width: 1024px) max(64vw, 122svh), 160vw" className="garden-zoom" />
            </motion.div>
          </AnimatePresence>
        </div>
        <Stage load={SCENE} data={null} />
        <div className="on-dark absolute bottom-0 left-0 z-10 flex max-w-full flex-col bg-plum text-white">
          <div className="px-(--gutter) pt-7 pb-5 lg:pr-12">
            <Rise text="Lush ambiance" className="text-title" />
            <p className="mt-2 max-w-[36ch] text-lead">Open floors, sunlight and plenty of greenery.</p>
          </div>
          <div role="group" aria-label="Garden views" className="flex gap-[5px] px-(--gutter) pb-7">
            {VIEWS.map((v, i) => (
              <button
                key={v.id}
                type="button"
                aria-label={v.alt}
                aria-pressed={i === view}
                onClick={() => setView(i)}
                className="h-16 w-22 overflow-hidden rounded-lg border-3 border-transparent transition-colors hover:border-white aria-pressed:border-lime"
              >
                <Photo id={v.id} alt="" sizes="92px" />
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="grid h-[30rem] grid-cols-2 gap-[5px] overflow-clip max-lg:mt-[5px] lg:h-[calc(100svh-var(--header-h))] lg:min-h-[35rem]">
        {COLUMNS.map((col, c) => (
          <div key={c} className="overflow-clip">
            <div data-drift>
              {[...col, ...col].map((p, i) => (
                <div key={i} className="aspect-[3/4] pb-[5px]">
                  <Photo id={p.id} alt={i < col.length ? p.alt : ""} sizes={"wide" in p ? "(min-width: 1024px) 33vw, 90vw" : "(min-width: 1024px) 18vw, 50vw"} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
