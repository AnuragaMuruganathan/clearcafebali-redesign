"use client";
import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";
import { DAYS, eventOn, EVENTS } from "@/lib/events";
import { CAFE, whatsapp } from "@/lib/site";
import { Photo } from "../Photo";
import { Rise } from "../Rise";
import { Stage } from "../Stage";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const SCENE = () => import("@/scenes/chess");

/** Three leaves of a folding screen that open flat as you scroll. */
export function WhatsOn() {
  const root = useRef<HTMLElement>(null);
  const [day, setDay] = useState<string>("Monday");
  const event = eventOn(day);
  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference) and (min-width: 1024px)", () => {
        const scrollTrigger = { trigger: root.current, start: "top 85%", end: "top 12%", scrub: 0.5 };
        gsap.utils.toArray<HTMLElement>("[data-leaf]").forEach((el, i) => {
          gsap.from(el, { rotateY: i % 2 ? 78 : -78, transformOrigin: i % 2 ? "0% 50%" : "100% 50%", ease: "none", scrollTrigger });
        });
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} id="whats-on" className="screen grid overflow-clip bg-lime-soft sm:grid-cols-2 lg:grid-cols-3" style={{ perspective: "1800px" }}>
      <div data-leaf className="flex flex-col bg-lime sm:max-lg:col-span-2">
        <div className="flex flex-1 flex-col justify-center px-(--gutter) py-9 lg:py-6">
          <Rise text="A week at Clear" className="text-title" />
          <div aria-live="polite" className="mt-5 min-h-28 text-lead">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p key={day} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, transition: { duration: 0.08 } }} transition={{ duration: 0.25 }}>
                <span className="block text-[1.5rem] font-bold tracking-[-0.02em]">{day}</span>
                {event ? `${event.name}, ${event.when.split(", ")[1]}` : "Garden and kitchen open"}
                <br />
                Open {CAFE.hours}, last order {CAFE.lastOrder}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
        <div role="group" aria-label="Days of the week" className="flex h-32 gap-[5px] lg:h-[calc((100svh-var(--header-h))*0.36)]">
          {DAYS.map((d) => {
            const has = eventOn(d);
            const on = d === day;
            return (
              <button key={d} type="button" aria-pressed={on} onClick={() => setDay(d)} className="group relative flex-1 outline-offset-[-6px]">
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-full origin-bottom transition-transform duration-500 ease-door ${has ? (has.id === "chess" ? "bg-magenta" : "bg-orchid") : "bg-leaf"} ${on ? "scale-y-100" : has ? "scale-y-[0.72] group-hover:scale-y-[0.82]" : "scale-y-50 group-hover:scale-y-[0.6]"}`}
                />
                <span className={`absolute inset-x-0 bottom-4 text-center text-[1.05rem] font-bold ${has?.id === "chess" ? "text-white" : "text-ink"}`}>
                  {d.slice(0, 3)}
                  <span className="sr-only">
                    {d.slice(3)}
                    {has && `, ${has.name}`}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      {EVENTS.map((e) => (
        <div key={e.id} data-leaf className={`flex flex-col ${e.tone}`}>
          <div data-stage="" className={`relative h-80 overflow-hidden lg:h-0 lg:flex-1 ${e.id === "chess" ? "bg-plum" : ""}`}>
            <Photo id={e.img} alt={e.alt} sizes="(min-width: 1024px) 40vw, (min-width: 640px) 60vw, 110vw" className={`absolute inset-0 ${e.id === "bahasa" ? "object-top" : "flat"}`} />
            {e.id === "chess" && <Stage load={SCENE} data={null} />}
          </div>
          <div className="flex flex-1 flex-col items-start px-(--gutter) py-7 lg:min-h-[max(17rem,16vw)] lg:flex-none lg:px-8">
            <h3 className="text-[clamp(1.7rem,2.5vw,2.4rem)]">{e.name}</h3>
            <p className="mt-2 mb-5 text-lead">
              {e.when}. {e.text}
            </p>
            <a href={whatsapp(`Hi, I would like to join ${e.name}. Is there a place free?`)} target="_blank" rel="noopener" className={`btn mt-auto ${e.button}`}>
              Reserve a spot
            </a>
          </div>
        </div>
      ))}
    </section>
  );
}
