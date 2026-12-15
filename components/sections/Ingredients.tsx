"use client";
import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { useEffect, useRef } from "react";
import { BALI, PENIDA, SMALL_ISLES } from "@/lib/bali";
import { SOURCES, UBUD } from "@/lib/sources";
import { useAutoAdvance } from "@/lib/use-auto-advance";
import { EASE } from "../MotionSettings";
import { Photo } from "../Photo";
import { Rise } from "../Rise";
import { Stage } from "../Stage";

gsap.registerPlugin(useGSAP);

const SCENE = () => import("@/scenes/island");
const route = (x: number, y: number) => {
  const mx = (x + UBUD.x) / 2;
  const my = (y + UBUD.y) / 2 - Math.hypot(x - UBUD.x, y - UBUD.y) * 0.28;
  return `M${x} ${y} Q${mx.toFixed(1)} ${my.toFixed(1)} ${UBUD.x} ${UBUD.y - 6}`;
};

/** Each ingredient travels across the island to the cafe, and the dish made with it swings in. */
export function Ingredients() {
  const root = useRef<HTMLElement>(null);
  const map = useRef<SVGSVGElement>(null);
  const [index, setIndex] = useAutoAdvance(SOURCES.length, 3800, root);
  const source = SOURCES[index];
  const live = useRef({ index, choose: setIndex as (i: number) => void });
  useEffect(() => {
    live.current.index = index;
  }, [index]);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo("[data-route]", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut" });
        gsap.fromTo("[data-home]", { scale: 1 }, { scale: 1.3, duration: 0.2, delay: 0.8, yoyo: true, repeat: 1, transformOrigin: "50% 100%" });
      });
    },
    { scope: map, dependencies: [index], revertOnUpdate: true },
  );

  return (
    <section ref={root} id="ingredients" className="screen on-dark relative grid overflow-clip bg-ink text-white lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.66fr)_minmax(0,0.85fr)]">
      <div className="contents lg:flex lg:flex-col lg:justify-center lg:pl-(--gutter)">
        <Rise text="From all over Bali" className="px-(--gutter) pt-9 text-title lg:px-0 lg:pt-0" />
        <div role="group" aria-label="Ingredients" className="order-3 flex flex-wrap gap-[5px] px-(--gutter) pb-6 lg:mt-5 lg:block lg:p-0">
          {SOURCES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className="relative min-h-11 rounded-xl px-3 text-left text-[1.1rem] font-medium transition-colors duration-200 hover:text-lime aria-pressed:text-ink max-lg:bg-white/10 lg:block lg:h-[8.6svh] lg:w-full lg:text-[clamp(1.1rem,1.75vw,2rem)] lg:whitespace-nowrap"
            >
              {i === index && <motion.span layoutId="ingredient" className="absolute inset-0 rounded-xl bg-lime" transition={{ duration: 0.4, ease: EASE }} />}
              <span className="relative">{s.what}</span>
            </button>
          ))}
        </div>
      </div>

      <div data-stage="" className="turntable relative order-2 flex items-center px-(--gutter) py-4 lg:order-none lg:pr-5 lg:pl-5">
        <svg ref={map} viewBox="22 304 470 322" className="flat w-full overflow-visible" role="img" aria-label={`Map of Bali: ${source.what.toLowerCase()} from ${source.place} to Clear Cafe in Ubud`}>
          <g data-coast className="fill-leaf">
            <path d={BALI} />
            <path d={PENIDA} />
            {SMALL_ISLES.map((d) => (
              <path key={d.slice(0, 20)} d={d} />
            ))}
          </g>
          {SOURCES.map((s, i) => {
            const on = i === index;
            return (
              <g key={s.id} onClick={() => setIndex(i)} className="cursor-pointer">
                <circle cx={s.x} cy={s.y} r="14" fill="transparent" />
                <circle cx={s.x} cy={s.y} r={on ? 5.5 : 3.4} className={`transition-[r,fill] duration-200 ${on ? "fill-magenta stroke-white" : "fill-ink"}`} strokeWidth={on ? 2 : 0} />
                <text
                  x={s.x + s.label[0]}
                  y={s.y + s.label[1]}
                  textAnchor={s.label[2]}
                  className={`text-[19px] font-medium lg:text-[12px] ${["kedonganan", "nusa-penida", "klungkung"].includes(s.id) ? "fill-white" : "fill-ink"} ${on ? "font-bold" : "max-lg:hidden"}`}
                >
                  {s.place}
                </text>
              </g>
            );
          })}
          <path data-route d={route(source.x, source.y)} pathLength={1} strokeDasharray="1" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
          <g data-home transform={`translate(${UBUD.x - 8} ${UBUD.y - 12})`}>
            <path d="M0 2.5Q0 0 2.5 0H10.5Q12.6 0 13.2 2L17 17.5Q17.6 20 15 20H2.5Q0 20 0 17.5Z" className="fill-magenta stroke-white" strokeWidth="1.6" />
          </g>
          <text x={UBUD.x - 12} y={UBUD.y + 4} textAnchor="end" className="fill-ink text-[19px] font-bold lg:text-[12px]">
            Ubud
          </text>
        </svg>
        <Stage load={SCENE} data={live} />
        <span data-place aria-hidden="true" className="map-label bg-paper text-ink">
          {source.place}
        </span>
        <span data-ubud aria-hidden="true" className="map-label bg-magenta text-white">
          Ubud
        </span>
      </div>

      <div className="relative order-4 h-96 overflow-clip lg:order-none lg:h-full" style={{ perspective: "1400px" }}>
        <AnimatePresence initial={false}>
          <motion.div
            key={source.id}
            className="absolute inset-0 origin-right bg-plum"
            initial={{ rotateY: 92 }}
            animate={{ rotateY: 0, zIndex: 1 }}
            exit={{ opacity: 0.99, zIndex: 0, transition: { duration: 0.75 } }}
            transition={{ duration: 0.75, ease: EASE }}
          >
            <Photo id={source.img} alt={source.dish} sizes="(min-width: 1024px) 60vw, 100vw" />
            <p className="absolute inset-x-0 bottom-0 bg-plum px-6 py-5 text-lead">
              <span className="block font-bold">{source.dish}</span>
              {source.text}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
