"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CAFE, NAV } from "@/lib/site";
import { Close } from "./icons";

export function Header() {
  const drawer = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState("");
  const close = () => drawer.current?.close();

  useEffect(() => {
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)), { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main > section[id]").forEach((s) => seen.observe(s));
    const wide = window.matchMedia("(min-width: 1100px)");
    const onChange = () => drawer.current?.close();
    wide.addEventListener("change", onChange);
    return () => {
      seen.disconnect();
      wide.removeEventListener("change", onChange);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-paper">
      <div className="flex h-(--header-h) items-center justify-between gap-6 px-(--gutter)">
        <a href="#home" aria-label="Clear Cafe, back to the top" className="shrink-0">
          <Image src="/brand/logo.png" alt="Clear Cafe" width={300} height={380} loading="eager" className="h-14 w-auto" />
        </a>
        <nav aria-label="Main" className="hidden items-center gap-7 min-[1100px]:flex">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} aria-current={current === n.id ? "true" : undefined} className="nav-link py-3 text-[17px] font-medium transition-colors hover:text-magenta aria-[current=true]:text-magenta">
              {n.label}
            </a>
          ))}
          <a href="#visit" className="btn btn-ink !min-h-12 text-[17px]">
            Book a table
          </a>
        </nav>
        <button type="button" aria-haspopup="dialog" onClick={() => drawer.current?.showModal()} className="flex size-12 flex-col items-center justify-center gap-[5px] min-[1100px]:hidden">
          <span className="sr-only">Open menu</span>
          <span className="h-[3px] w-7 rounded bg-ink" />
          <span className="h-[3px] w-7 rounded bg-ink" />
        </button>
      </div>

      <dialog ref={drawer} aria-label="Main menu" className="m-0 h-dvh w-full overflow-y-auto bg-leaf text-ink">
        <div className="relative flex min-h-full flex-col">
          <div className="absolute inset-y-0 left-0 w-[22%] bg-lime" aria-hidden="true" />
          <div className="relative flex h-(--header-h) items-center justify-between px-(--gutter)">
            <Image src="/brand/logo.png" alt="Clear Cafe" width={300} height={380} className="h-14 w-auto" />
            <button type="button" onClick={close} className="flex size-12 items-center justify-center">
              <span className="sr-only">Close menu</span>
              <Close />
            </button>
          </div>
          <nav aria-label="Main" className="relative flex flex-1 flex-col justify-center px-(--gutter) pb-6">
            {NAV.map((n) => (
              <a key={n.id} href={`#${n.id}`} onClick={close} className="py-2 text-[clamp(1.9rem,9vw,2.7rem)] leading-tight font-bold tracking-[-0.03em]">
                {n.label}
              </a>
            ))}
          </nav>
          <div className="on-dark relative flex flex-wrap items-center justify-between gap-4 bg-magenta px-(--gutter) py-6 text-white">
            <p>
              Open daily, {CAFE.hours}
              <br />
              {CAFE.address}
            </p>
            <a href="#visit" onClick={close} className="btn btn-paper">
              Book a table
            </a>
          </div>
        </div>
      </dialog>
    </header>
  );
}
