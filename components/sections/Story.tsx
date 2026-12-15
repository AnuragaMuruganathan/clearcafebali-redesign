"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { Photo } from "../Photo";
import { Rise } from "../Rise";
import { Stage } from "../Stage";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const SCENE = () => import("@/scenes/blinds");
const SLATS = 9;
const BACKS = ["bg-lime", "bg-leaf", "bg-magenta", "bg-lime-soft", "bg-plum", "bg-leaf", "bg-orchid", "bg-lime", "bg-magenta"];
const STEPS = [
  { title: "Vegan, vegetarian and raw at heart", tone: "bg-lime-soft", h: "lg:h-[62%]" },
  { title: "Seafood for those who want it", tone: "bg-lime", h: "lg:h-[81%]" },
  { title: "Nut milks and dressings made here", tone: "bg-leaf", h: "lg:h-full" },
];

/** Blinds in the logo's colours turn over, one by one, into a photo of the garden. */
export function Story() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const scrollTrigger = { trigger: root.current, start: "top 78%", end: "top 12%", scrub: 0.5 };
        gsap.from("[data-slat]", { rotateY: -180, ease: "none", stagger: 0.09, scrollTrigger });
      });
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference) and (min-width: 1024px)", () => {
        gsap.from("[data-step]", { yPercent: 101, duration: 0.7, ease: "power3.out", stagger: 0.12, scrollTrigger: { trigger: "[data-steps]", start: "top 85%", once: true } });
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} id="story" className="screen relative grid overflow-clip bg-paper lg:grid-cols-[46%_1fr]">
      <div role="img" aria-label="Two friends eating at a stone table beside the garden pond" data-stage="" className="relative flex h-[26rem] bg-mint lg:h-full" style={{ perspective: "1600px" }}>
        {Array.from({ length: SLATS }, (_, i) => (
          <div key={i} data-slat className="flat relative h-full flex-1 [transform-style:preserve-3d]">
            <div className="absolute inset-y-0 -right-px left-0 overflow-hidden [backface-visibility:hidden]">
              <div className="absolute inset-y-0" style={{ width: `${SLATS * 100}%`, left: `${-i * 100}%` }}>
                <Photo id="garden-table" alt="" sizes="(min-width: 1024px) 46vw, 100vw" className="object-[50%_62%]" />
              </div>
            </div>
            <div className={`absolute inset-0 [transform:rotateY(180deg)] [backface-visibility:hidden] ${BACKS[i]}`} />
          </div>
        ))}
        <Stage load={SCENE} data={null} />
      </div>
      <div className="flex flex-col">
        <div className="flex flex-1 flex-col justify-center px-(--gutter) py-9 lg:py-6">
          <Rise text="Eat the food you wish to be!" className="text-display text-magenta" />
          <p className="mt-4 max-w-[38ch] text-lead">Clear Cafe was built by people who wanted a restaurant that cares about its guests, its farmers and its crew.</p>
        </div>
        <ul data-steps className="grid overflow-clip sm:grid-cols-3 lg:h-[50%] lg:items-end">
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              data-step
              className={`flex items-end px-(--gutter) py-5 text-[clamp(1.25rem,1.7vw,1.7rem)] leading-[1.12] font-bold text-balance tracking-[-0.03em] sm:min-h-32 sm:py-6 ${i ? "sm:px-6" : "sm:pr-5"} ${s.tone} ${s.h}`}
            >
              {s.title}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
