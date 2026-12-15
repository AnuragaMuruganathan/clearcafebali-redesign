"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { CAFE } from "@/lib/site";
import { Stage } from "../Stage";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const SCENE = () => import("@/scenes/plates");
const PLANES = ["lime-soft", "lime", "leaf", "lime", "lime", "leaf", "plum", "magenta", "leaf", "lime-soft", "magenta", "orchid"];
// where each plate rolls in from, so that no two plates cross
const FROM = [
  { x: { xPercent: -125 }, turn: -70 },
  { x: { yPercent: -125 }, turn: 24 },
  { x: { xPercent: 130 }, turn: 70 },
];
const Disc = ({ className }: { className: string }) => (
  <svg viewBox="0 0 2 2" aria-hidden="true" className={`flat absolute inset-0 size-full ${className}`}>
    <circle cx="1" cy="1" r="1" />
  </svg>
);
// text sizes follow the plate (cqi), so a quote always fits inside its circle
const PLATE = "@container relative aspect-square";
const INSIDE = "relative flex h-full items-center justify-center text-center";

/** The cover of the printed menu: colour planes, with plates that roll into place. */
export function Guests() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add({ motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 1024px)" }, (c) => {
        if (!c.conditions!.motion) return;
        const wide = c.conditions!.wide;
        gsap.utils.toArray<HTMLElement>("[data-plate]").forEach((el, i) => {
          const from = wide ? FROM[i] : { x: { xPercent: i === 1 ? 120 : -120 }, turn: i === 1 ? 50 : -50 };
          const roll = { duration: 1.15, delay: wide ? i * 0.12 : 0, ease: "power3.out", scrollTrigger: { trigger: wide ? root.current : el.parentElement, start: wide ? "top 55%" : "top 88%", once: true } };
          gsap.from(el, { ...from.x, ...roll });
          gsap.from(el.querySelector("[data-turn]"), { rotate: from.turn, ...roll });
        });
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} id="guests" data-stage="" className="screen relative grid overflow-clip bg-leaf">
      <h2 className="sr-only">What guests say</h2>
      <div aria-hidden="true" className="absolute inset-0 grid grid-cols-[19%_33%_26%_22%] grid-rows-[38%_34%_28%]">
        {PLANES.map((c, i) => (
          <span key={i} style={{ background: `var(--color-${c})` }} />
        ))}
      </div>
      <Stage load={SCENE} data={null} />
      <div className="relative grid grid-cols-1 content-center lg:content-stretch px-(--gutter) py-6 sm:grid-cols-[1.4fr_1fr] sm:items-center lg:grid-cols-[1.28fr_1fr_0.86fr] lg:gap-[5px] lg:px-5 lg:py-5">
        <div className="w-full sm:row-span-2 lg:row-span-1 lg:max-w-[calc(100svh-var(--header-h)-2.5rem)] lg:justify-self-center">
          <figure data-plate className={PLATE}>
            <Disc className="fill-paper" />
            <div className={INSIDE}>
              <div data-turn className="flex flex-col items-center">
                <blockquote className="max-w-[78cqi] text-[clamp(1.2rem,7.6cqi,2.7rem)] leading-[1.2] font-bold tracking-[-0.03em] text-balance">
                  “Sit with friends, laugh, eat, drink and watch Bali time stand still.”
                </blockquote>
                <figcaption className="mt-[4cqi] leading-snug">
                  <span className="font-bold text-magenta">Michael Franti</span>
                  <br />
                  musician
                </figcaption>
              </div>
            </div>
          </figure>
        </div>
        <div className="w-[78%] max-sm:justify-self-end sm:w-full lg:self-start">
          <figure data-plate className={PLATE}>
            <Disc className="fill-paper" />
            <div className={INSIDE}>
              <div data-turn className="flex flex-col items-center">
                <blockquote className="max-w-[78cqi] text-[clamp(1.1rem,7.8cqi,2.2rem)] leading-[1.22] font-bold tracking-[-0.025em] text-balance">“If you’re in Bali, Clear Cafe is a must see.”</blockquote>
                <figcaption className="mt-[4cqi] leading-snug">
                  <span className="font-bold text-magenta">Linda Garland</span>
                  <br />
                  designer
                </figcaption>
              </div>
            </div>
          </figure>
        </div>
        <div className="w-[72%] max-sm:-mt-8 sm:w-full lg:self-end">
          <div data-plate className={`${PLATE} on-dark text-white`}>
            <Disc className="fill-ink" />
            <div className={INSIDE}>
              <div data-turn className="flex flex-col items-center">
                <p className="text-[28cqi] leading-none font-bold tracking-[-0.05em]">4.3</p>
                <p className="mt-[2cqi] leading-snug">
                  out of 5 on Google,
                  <br />
                  from 4,583 reviews
                </p>
                <a href={CAFE.maps} target="_blank" rel="noopener" className="link inline-flex min-h-11 items-center text-lime">
                  Read them
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
