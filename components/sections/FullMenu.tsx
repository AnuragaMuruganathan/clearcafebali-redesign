"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { dietLabels, DIETS, DISHES, matchesDiet, SECTIONS } from "@/lib/menu";
import { CAFE } from "@/lib/site";
import { Close, Search } from "../icons";

const normal = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** The whole printed menu as a searchable list. Loaded only when someone opens it. */
export default function FullMenu({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [diet, setDiet] = useState("");
  const [query, setQuery] = useState("");
  useEffect(() => dialog.current?.showModal(), []);

  const q = normal(query.trim());
  const groups = SECTIONS.map((s) => ({
    ...s,
    dishes: DISHES.filter((d) => d.section === s.id && (!diet || matchesDiet(d, diet)) && (!q || normal(`${d.name} ${d.desc} ${s.label}`).includes(q))),
  })).filter((s) => s.dishes.length);
  const count = groups.reduce((n, g) => n + g.dishes.length, 0);

  return (
    <dialog ref={dialog} aria-label="Full menu" onClose={onClose} className="m-0 h-dvh w-full overflow-y-auto bg-paper text-ink">
      <div className="sticky top-0 z-10 bg-mint px-(--gutter) py-4">
        <div className="flex items-center gap-4">
          <h2 className="text-[clamp(1.8rem,3vw,2.6rem)] max-sm:sr-only">Menu</h2>
          <label className="search-box flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-xl bg-white px-4 focus-within:outline-3 focus-within:outline-ink lg:ml-auto lg:max-w-md">
            <Search />
            <span className="sr-only">Search the menu</span>
            <input
              type="search"
              name="q"
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try mango or tofu"
              className="w-full min-w-0 bg-transparent py-2 text-lead outline-none placeholder:text-moss"
            />
          </label>
          <button type="button" onClick={() => dialog.current?.close()} className="flex size-12 shrink-0 items-center justify-center rounded-xl hover:bg-white">
            <span className="sr-only">Close</span>
            <Close />
          </button>
        </div>
        <div role="group" aria-label="Show only" className="scroll-row -mx-(--gutter) mt-3 flex gap-[5px] overflow-x-auto px-(--gutter)">
          {DIETS.map((d) => (
            <button key={d.id} type="button" className="chip shrink-0" aria-pressed={diet === d.id} onClick={() => setDiet(diet === d.id ? "" : d.id)}>
              {d.icon && <Image src={d.icon} alt="" width={26} height={26} />}
              {d.label}
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" role="status">
        {count} dishes
      </p>
      {count === 0 ? (
        <div className="px-(--gutter) py-12">
          <p className="text-lead">Nothing matches. Try one ingredient, such as “coconut”.</p>
          <button
            type="button"
            className="btn btn-ink mt-5"
            onClick={() => {
              setQuery("");
              setDiet("");
            }}
          >
            Show the whole menu
          </button>
        </div>
      ) : (
        <div className="gap-x-12 px-(--gutter) py-8 md:columns-2 xl:columns-3">
          {groups.map((g) => (
            <div key={g.id} className="mb-8">
              <h3 className="text-[1.7rem] break-after-avoid text-magenta">{g.label}</h3>
              <ul>
                {g.dishes.map((d) => {
                  const labels = dietLabels(d).filter((l) => l !== "Nut free");
                  return (
                    <li key={d.slug} className="break-inside-avoid border-b border-ink/15 py-2.5">
                      <p className="flex items-baseline justify-between gap-4 text-[1.1rem] leading-snug font-bold">
                        {d.name} <span className="whitespace-nowrap">{d.price}</span>
                      </p>
                      {d.desc && <p className="text-[1rem] leading-snug text-moss">{d.desc}</p>}
                      {labels.length > 0 && <p className="text-[0.95rem] font-medium text-magenta">{labels.join(", ")}</p>}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <a href={CAFE.menuPdf} target="_blank" rel="noopener" className="link inline-flex min-h-11 items-center">
            Printed menu (PDF, 1.1 MB)
          </a>
        </div>
      )}
    </dialog>
  );
}
