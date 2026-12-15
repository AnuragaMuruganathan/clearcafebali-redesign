"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import { useRef, useState, type KeyboardEvent } from "react";
import type { Pick } from "@/lib/featured";
import { Arrow } from "../icons";
import { Photo, preload } from "../Photo";
import { Rise } from "../Rise";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const FullMenu = dynamic(() => import("./FullMenu"), { ssr: false });
const BANDS = ["bg-magenta text-white", "bg-lime text-ink", "bg-plum text-white", "bg-leaf text-ink", "bg-orchid text-ink"];

type Group = { label: string; dishes: Pick[] };

/** Five doors that lean into each other. One stands open; changing the course turns every door around. */
export function Menu({ groups, total }: { groups: Group[]; total: number }) {
  // each door has two faces, so the next dish is always waiting on the side you cannot see
  const [state, setState] = useState({ turn: 0, front: 0, back: 0 });
  const [open, setOpen] = useState(0);
  const [full, setFull] = useState(false);
  const shelf = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const showing = state.turn % 2 ? state.back : state.front;

  // the closed doors swing open on their hinges as the section arrives
  useGSAP(
    () => {
      const doors = { duration: 1, ease: "power3.out", stagger: 0.1, transformPerspective: 1500, clearProps: "transform", scrollTrigger: { trigger: shelf.current, start: "top 78%", once: true } };
      gsap.matchMedia().add({ motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 1024px)" }, (c) => {
        if (!c.conditions!.motion) return;
        gsap.from(".shelf-door", c.conditions!.wide ? { rotateY: 88, transformOrigin: "0% 50%", ...doors } : { rotateX: -80, transformOrigin: "50% 0%", ...doors });
      });
    },
    { scope: shelf },
  );

  const choose = (g: number) => {
    if (g === showing) return;
    setState((s) => ({ turn: s.turn + 1, front: s.turn % 2 ? g : s.front, back: s.turn % 2 ? s.back : g }));
  };
  const arrows = (e: KeyboardEvent) => {
    const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    const next = (showing + by + groups.length) % groups.length;
    choose(next);
    tabs.current?.querySelectorAll("button")[next].focus();
  };

  return (
    <section id="menu" className="screen flex flex-col overflow-clip bg-mint">
      <div className="flex flex-col gap-5 px-(--gutter) pt-9 pb-6 lg:flex-row lg:items-end lg:justify-between lg:pt-8">
        <Rise text="Healthy eats" className="text-title" />
        <div ref={tabs} role="tablist" aria-label="Courses" onKeyDown={arrows} className="scroll-row -mx-(--gutter) flex gap-[5px] overflow-x-auto px-(--gutter) lg:mx-0 lg:px-0">
          {groups.map((g, i) => (
            <button
              key={g.label}
              type="button"
              role="tab"
              id={`course-${i}`}
              aria-controls="dishes"
              aria-selected={i === showing}
              tabIndex={i === showing ? 0 : -1}
              onClick={() => choose(i)}
              onPointerEnter={() => g.dishes.forEach((d) => preload(d.img))}
              onFocus={() => g.dishes.forEach((d) => preload(d.img))}
              className="chip shrink-0"
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      <div ref={shelf} id="dishes" role="tabpanel" aria-labelledby={`course-${showing}`} className="flex h-[39rem] flex-col gap-[5px] lg:h-auto lg:min-h-[20rem] lg:flex-1 lg:flex-row lg:gap-0">
        {groups[0].dishes.map((_, i) => {
          const on = i === open;
          const face = (g: number, hidden: boolean, back: boolean) => {
            const d = groups[g].dishes[i];
            return (
              <span aria-hidden={hidden} className={`shelf-face overflow-hidden ${i % 2 ? "shelf-b" : "shelf-a"} ${back ? "[transform:rotateY(180deg)]" : ""}`}>
                <Photo id={d.img} alt="" sizes="(min-width: 1024px) 40vw, 100vw" className="transition-transform duration-700 ease-door" style={{ transform: on ? "scale(1)" : "scale(1.12)" }} />
                <span
                  className={`absolute inset-x-0 bottom-0 flex min-h-18 flex-col justify-center py-3 text-left lg:min-h-[9.6rem] lg:justify-start lg:py-4 ${BANDS[(i + g) % 5]} ${i % 2 ? "px-(--gutter) lg:pr-3 lg:pl-[calc(var(--lean)+0.5rem)]" : i === 4 ? "px-(--gutter) lg:pl-5 lg:pr-[calc(var(--lean)+0.75rem)]" : i ? "px-(--gutter) lg:pl-5" : "px-(--gutter)"}`}
                >
                  <span className="flex items-baseline justify-between gap-4 text-[clamp(1.1rem,1.45vw,1.4rem)] leading-tight font-bold tracking-[-0.02em] lg:block">
                    <span className="block">{d.name}</span>
                    <span className="block font-medium whitespace-nowrap">{d.price}</span>
                  </span>
                  <span aria-hidden={!on} className={`grid transition-[grid-template-rows,opacity] duration-500 ease-door ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                    <span className="overflow-hidden">
                      <span className="mt-1 line-clamp-2 max-w-[46ch] text-[1rem] leading-snug">{d.desc}</span>
                    </span>
                  </span>
                </span>
              </span>
            );
          };
          return (
            <button
              key={i}
              type="button"
              aria-expanded={on}
              onClick={() => setOpen(i)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}
              className={`shelf-door relative min-h-0 min-w-0 basis-18 lg:basis-0 ${on ? "grow lg:grow-[3.1]" : "grow-0 lg:grow"} lg:last:-mr-(--lean) ${i % 2 ? "lg:ml-[calc(5px-var(--lean))]" : i ? "lg:ml-[5px]" : ""}`}
            >
              <span className="shelf-turn" style={{ transform: `rotateY(${state.turn * 180}deg)`, transitionDelay: `${i * 80}ms` }}>
                {face(state.front, state.turn % 2 === 1, false)}
                {face(state.back, state.turn % 2 === 0, true)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-4 bg-mint px-(--gutter) py-5 sm:flex-row sm:items-center sm:justify-between">
        <p>45K is Rp 45,000. Bills add 10% tax and 10% service.</p>
        <button type="button" aria-haspopup="dialog" onClick={() => setFull(true)} className="btn btn-ink self-start">
          See all {total} dishes and drinks <Arrow />
        </button>
      </div>
      {full && <FullMenu onClose={() => setFull(false)} />}
    </section>
  );
}
