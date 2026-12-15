"use client";
import { useGSAP } from "@gsap/react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Pick } from "@/lib/featured";
import { Photo } from "../Photo";
import { Rise } from "../Rise";
import { Stage } from "../Stage";

gsap.registerPlugin(useGSAP);

const SCENE = () => import("@/scenes/doors");
const BACKS = ["bg-magenta", "bg-lime", "bg-plum", "bg-lime-soft", "bg-orchid"];

/** A revolving door of ten logo doorways. Each shows a dish; the backs are the logo's colours. */
export function Hero({ dishes }: { dishes: Pick[] }) {
  const root = useRef<HTMLElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const spin = useRef({ angle: 0, speed: 0, held: false, x: 0 });
  const [front, setFront] = useState(0);
  const turn = 360 / dishes.length;
  const dish = dishes[front];

  useGSAP(
    (_, contextSafe) => {
      const s = spin.current;
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const stage = ring.current!.parentElement!;
      let shown = 0;
      let seen = true;
      let scroll = window.scrollY;
      const watch = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
      watch.observe(stage);
      if (!still) s.speed = -210;
      const tick = contextSafe!((_t: number, ms: number) => {
        if (!seen) return;
        const dt = Math.min(ms, 50) / 1000;
        if (!still) {
          const y = window.scrollY;
          s.speed -= (y - scroll) * 0.16;
          scroll = y;
        }
        if (!s.held) {
          const rest = still || stage.matches(":hover, :focus") ? 0 : -13;
          s.speed += (rest - s.speed) * Math.min(1, dt * 2.2);
          s.angle += s.speed * dt;
        }
        // the 3D scene reads the same angle, so the flat ring can rest while it is hidden
        if (stage.dataset.stage !== "on") ring.current!.style.transform = `translateZ(calc(var(--w) * -1.5)) rotateX(-4deg) rotateY(${s.angle.toFixed(2)}deg)`;
        const now = ((Math.round(-s.angle / turn) % dishes.length) + dishes.length) % dishes.length;
        if (now !== shown) setFront((shown = now));
      });
      gsap.ticker.add(tick);
      return () => {
        gsap.ticker.remove(tick);
        watch.disconnect();
      };
    },
    { scope: root },
  );

  const down = (e: PointerEvent<HTMLDivElement>) => {
    spin.current.held = true;
    spin.current.x = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    const s = spin.current;
    if (!s.held) return;
    const by = (e.clientX - s.x) * 0.22;
    s.angle += by;
    s.speed = by * 45;
    s.x = e.clientX;
  };
  const up = () => (spin.current.held = false);
  const key = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const s = spin.current;
    s.speed = 0;
    gsap.to(s, { angle: (Math.round(s.angle / turn) + (e.key === "ArrowRight" ? -1 : 1)) * turn, duration: 0.6, ease: "power3.out", overwrite: true });
  };

  return (
    <section ref={root} id="home" className="screen relative flex flex-col overflow-clip bg-leaf">
      <div aria-hidden="true" className="absolute inset-y-0 left-0 w-[30%] bg-lime lg:w-[24%]">
        <div className="h-[20%] bg-lime-soft" />
      </div>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 flex h-24 bg-magenta lg:h-[17%]">
        <span className="w-[30%] bg-plum lg:w-[24%]" />
        <span className="ml-auto w-[16%] bg-orchid" />
      </div>

      <div className="relative z-10 px-(--gutter) pt-7 lg:flex lg:w-[50%] lg:flex-1 lg:flex-col lg:justify-center lg:pt-0 lg:pb-[calc((100svh-var(--header-h))*0.17)]">
        <Rise as="h1" onLoad text="Fresh, delicious, healthy food in Ubud" className="max-w-[9em] text-display lg:max-w-[6.2em] lg:text-hero lg:leading-[1.1]" />
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 lg:mt-15">
          <a href="#visit" className="btn btn-ink">
            Book a table
          </a>
          <a href="#menu" className="link inline-flex min-h-11 items-center">
            See the menu
          </a>
        </div>
      </div>

      <div
        role="group"
        tabIndex={0}
        aria-label={`Revolving door of dishes, now showing ${dish.name}. Drag or use the arrow keys to turn it.`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
        data-stage=""
        className="ring-stage relative mt-2 flex-1 cursor-grab touch-pan-y select-none active:cursor-grabbing lg:absolute lg:inset-y-0 lg:right-0 lg:mt-0 lg:w-[62%]"
      >
        <div ref={ring} className="ring-3d flat">
          {dishes.map((d, i) => (
            <div key={d.slug} className="ring-item" style={{ ["--a" as string]: `${i * turn}deg` }}>
              <div className="door-face">
                <Photo id={d.img} alt="" sizes="(min-width: 1024px) 46vw, 60vw" eager />
              </div>
              <div className={`door-face door-back ${BACKS[i % BACKS.length]}`} />
            </div>
          ))}
        </div>
        <Stage load={SCENE} data={spin} />
      </div>

      <div className="on-dark pointer-events-none relative z-10 flex h-24 items-center px-(--gutter) text-white lg:absolute lg:bottom-0 lg:left-[24%] lg:h-[17%] lg:px-8" aria-hidden="true">
        <motion.p key={dish.slug} className="text-[clamp(1.25rem,2vw,2rem)] leading-tight font-bold tracking-[-0.03em]" initial={{ y: 10 }} animate={{ y: 0 }} transition={{ duration: 0.25 }}>
          {dish.name} <span className="font-medium">{dish.price}</span>
        </motion.p>
      </div>
    </section>
  );
}
