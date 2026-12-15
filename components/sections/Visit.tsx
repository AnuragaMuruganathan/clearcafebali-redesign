"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { CAFE } from "@/lib/site";
import { Booking } from "../Booking";
import { Photo } from "../Photo";
import { Rise } from "../Rise";
import { Stage } from "../Stage";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const SCENE = () => import("@/scenes/entrance");

/** The cafe's round door opens as you reach the booking form. */
export function Visit() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-round]",
          { clipPath: "circle(16% at 42% 48%)" },
          { clipPath: "circle(120% at 42% 48%)", ease: "power1.in", scrollTrigger: { trigger: "[data-round]", start: "top 85%", end: "top 30%", scrub: 0.5 } },
        );
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} id="visit" className="last-frame relative grid overflow-clip bg-lime lg:grid-cols-[1fr_38%]">
      <Booking>
        <Rise text="Come and eat" className="text-display" />
        <p className="mt-3 text-lead">
          {CAFE.address}
          <br />
          Daily, {CAFE.hours}
        </p>
        <a href={CAFE.maps} target="_blank" rel="noopener" className="link mt-2 self-start text-lead">
          Get directions
        </a>
      </Booking>
      <div data-stage="" className="relative h-96 overflow-clip bg-lime-soft lg:h-auto">
        <div data-round className="gate absolute inset-0 overflow-hidden">
          <Photo id="round-door" alt="A waitress carrying kombucha past the round wooden door" sizes="(min-width: 1024px) max(38vw, 120svh), 160vw" className="object-[30%_50%]" />
        </div>
        <Stage load={SCENE} data={null} />
      </div>
    </section>
  );
}
