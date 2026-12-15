"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Fragment, useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** A heading whose words climb out of a hidden line, one after another. */
export function Rise({ as: Tag = "h2", text, className = "", onLoad = false }: { as?: "h1" | "h2"; text: string; className?: string; onLoad?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-word]", {
          yPercent: 115,
          rotate: 5,
          duration: 0.8,
          ease: "power4.out",
          stagger: 0.05,
          ...(!onLoad && { scrollTrigger: { trigger: ref.current, start: "top 88%", once: true } }),
        });
      });
    },
    { scope: ref },
  );
  return (
    <Tag ref={ref} className={className}>
      {text.split(" ").map((word, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className="-my-[0.14em] inline-block overflow-clip py-[0.14em] align-bottom">
            <span data-word className="inline-block origin-bottom-left">
              {word}
            </span>
          </span>
        </Fragment>
      ))}
    </Tag>
  );
}
