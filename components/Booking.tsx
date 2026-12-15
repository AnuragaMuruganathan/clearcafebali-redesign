"use client";
import { useInView } from "framer-motion";
import { useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { whatsapp } from "@/lib/site";
import { Calendar, Minus, Plus, Whatsapp } from "./icons";

/** Every half hour from opening to last order. */
const TIMES = Array.from({ length: 29 }, (_, i) => `${8 + Math.floor(i / 2)}:${i % 2 ? "30" : "00"}`);
const MOST = 9;
const DAY = 24 * 60 * 60 * 1000;

const dateOf = (iso: string) => new Date(`${iso}T00:00:00Z`);
const write = (iso: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(dateOf(iso));

/** The date and time in Ubud, whatever time zone the visitor books from. */
function ubudNow() {
  const [date, time] = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Makassar", dateStyle: "short", timeStyle: "short" }).format(new Date()).split(" ");
  const [h, m] = time.split(":").map(Number);
  return { date, minutes: h * 60 + m };
}
const minutesOf = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};
/** The first day that still has a free time: after the last order it is tomorrow. */
function firstDay() {
  const now = ubudNow();
  return now.minutes < minutesOf(TIMES[TIMES.length - 1]) ? now.date : new Date(dateOf(now.date).getTime() + DAY).toISOString().slice(0, 10);
}
const never = () => () => {};

type Problem = { field: "day" | "time" | "name"; text: string } | null;

/** A booking board in the logo's colour planes. It opens WhatsApp with the message written. */
export function Booking({ children }: { children: ReactNode }) {
  const [people, setPeople] = useState(2);
  const [day, setDay] = useState("");
  const [time, setTime] = useState(8);
  const [problem, setProblem] = useState<Problem>(null);
  const [sent, setSent] = useState(false);
  // the page is built in advance, so the dates are filled in on the visitor's device
  const first = useSyncExternalStore(never, firstDay, () => "");
  const days = Array.from({ length: 7 }, (_, i) => (first ? new Date(dateOf(first).getTime() + i * DAY).toISOString().slice(0, 10) : ""));
  const other = day !== "" && !days.includes(day);
  const table = useRef<HTMLDivElement>(null);
  const laid = useInView(table, { once: true, amount: 0.6 });

  const change = (update: () => void) => {
    update();
    setProblem(null);
    setSent(false);
  };
  const guests = (by: number) => change(() => setPeople((n) => Math.min(MOST, Math.max(1, n + by))));

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const name = String(new FormData(form).get("name") ?? "").trim();
    const stop = (field: NonNullable<Problem>["field"], text: string, focus: string) => {
      setProblem({ field, text });
      form.querySelector<HTMLElement>(focus)?.focus();
    };
    const now = ubudNow();
    if (!day) return stop("day", "Choose a day", "[name=day]");
    if (day < now.date) return stop("day", "That day has passed", "[name=date]");
    if (day === now.date && minutesOf(TIMES[time]) <= now.minutes) return stop("time", "Already past in Ubud", "[name=time]");
    if (!name) return stop("name", "Add your name", "[name=name]");
    setProblem(null);
    setSent(true);
    const party = people === 1 ? "1 person" : people === MOST ? "9 or more people" : `${people} people`;
    const text = `Hi, I would like to book a table for ${party} on ${write(day, { weekday: "long", day: "numeric", month: "long" })} at ${TIMES[time]}. My name is ${name}.`;
    window.open(whatsapp(text), "_blank", "noopener");
  }

  const note = (field: NonNullable<Problem>["field"]) => (
    <span id={`${field}-problem`} role="alert" className="block">
      {problem?.field === field && <span className="mt-1 inline-block rounded-md bg-magenta px-2 py-0.5 text-[0.95rem] leading-snug font-medium text-white">{problem.text}</span>}
    </span>
  );

  return (
    <form onSubmit={submit} noValidate className="booking flex flex-col gap-[5px]">
      <div className="grid flex-1 sm:grid-cols-[1fr_auto]">
        <div className="flex flex-col justify-center px-(--gutter) py-8 sm:py-2 sm:pr-3">{children}</div>
        <div role="group" aria-label="Number of people" className="flex items-center justify-center gap-4 bg-leaf px-(--gutter) py-5 sm:px-6 sm:py-4 xl:gap-6 xl:px-9">
          <button type="button" aria-label="One person fewer" aria-disabled={people === 1} onClick={() => guests(-1)} className="step">
            <Minus />
          </button>
          <div ref={table} className="booking-table">
            {Array.from({ length: MOST }, (_, i) => {
              const on = laid && i < people;
              return (
                <span
                  key={i}
                  aria-hidden="true"
                  className="booking-plate"
                  style={{ transform: `translate(-50%, -50%) rotate(${Math.min(i / people, 1) * 360}deg) translateY(${on ? -208 : 0}%) scale(${on ? 1 : 0.2})`, opacity: on ? 1 : 0 }}
                />
              );
            })}
            <output aria-live="polite" className="relative text-center leading-none text-white">
              <span className="block text-[clamp(2.2rem,3.4vw,3.2rem)] font-bold tracking-[-0.04em]">{people === MOST ? "9+" : people}</span>
              <span className="mt-1 block font-medium">{people === 1 ? "person" : "people"}</span>
            </output>
          </div>
          <button type="button" aria-label="One person more" aria-disabled={people === MOST} onClick={() => guests(1)} className="step">
            <Plus />
          </button>
        </div>
      </div>

      <div className="booking-row">
        <p id="day-label" className="booking-label bg-lime">
          Which day?
          {note("day")}
        </p>
        <div role="radiogroup" aria-labelledby="day-label" aria-describedby="day-problem" className="grid grid-cols-4 gap-[5px] sm:grid-cols-8">
          {days.map((d, i) => (
            <label key={i} className="booking-day">
              <input type="radio" name="day" value={d} checked={d !== "" && d === day} disabled={!d} onChange={() => change(() => setDay(d))} />
              <span>
                <span className="block font-medium">{d && write(d, { weekday: "short" })}</span>
                <span className="block text-[clamp(1.5rem,2vw,1.9rem)] leading-tight font-bold">{d && write(d, { day: "numeric" })}</span>
              </span>
            </label>
          ))}
          <label className="booking-day">
            <input
              type="date"
              name="date"
              aria-label="Other day"
              autoComplete="off"
              min={first || undefined}
              value={other ? day : ""}
              data-on={other || undefined}
              onClick={(e) => {
                try {
                  e.currentTarget.showPicker();
                } catch {
                  // older browsers open the calendar by themselves
                }
              }}
              onChange={(e) => {
                const { value } = e.currentTarget;
                change(() => setDay(value));
              }}
            />
            <span>
              {other ? (
                <>
                  <span className="block font-medium">{write(day, { month: "short" })}</span>
                  <span className="block text-[clamp(1.5rem,2vw,1.9rem)] leading-tight font-bold">{write(day, { day: "numeric" })}</span>
                </>
              ) : (
                <>
                  <span className="block font-medium">Other</span>
                  <span className="grid h-[clamp(1.875rem,2.5vw,2.375rem)] place-items-center">
                    <Calendar />
                  </span>
                </>
              )}
            </span>
          </label>
        </div>
      </div>

      <div className="booking-row">
        <label htmlFor="booking-time" className="booking-label bg-mint">
          What time?
          {note("time")}
        </label>
        <div className="flex items-center gap-5 bg-mint px-(--gutter) pb-5 sm:py-3 sm:pr-6 sm:pl-0">
          <span aria-hidden="true" className="w-[3.1em] shrink-0 text-[clamp(1.7rem,2.5vw,2.4rem)] leading-none font-bold tracking-[-0.04em] tabular-nums">
            {TIMES[time]}
          </span>
          <div className="booking-slats">
            {TIMES.map((t, i) => (
              <span key={t} aria-hidden="true" className={i === time ? "bg-magenta" : "bg-leaf"} style={{ transform: `scaleY(${(0.42 + 0.58 * Math.exp(-(((i - time) / 2.4) ** 2))).toFixed(3)})` }} />
            ))}
            <input
              id="booking-time"
              type="range"
              name="time"
              min={0}
              max={TIMES.length - 1}
              value={time}
              aria-valuetext={TIMES[time]}
              aria-describedby="time-problem"
              onChange={(e) => {
                const { value } = e.currentTarget;
                change(() => setTime(+value));
              }}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-[5px] sm:grid-cols-[1fr_auto]">
        <div className="booking-name">
          <label htmlFor="booking-name" className="booking-label">
            Your name
            {note("name")}
          </label>
          <input id="booking-name" type="text" name="name" autoComplete="name" aria-invalid={problem?.field === "name"} aria-describedby="name-problem" onChange={() => (problem || sent) && change(() => {})} />
        </div>
        <button type="submit" className="booking-send on-dark">
          <span className="flex items-center gap-3 text-lead font-bold">
            <Whatsapp />
            Send on WhatsApp
          </span>
        </button>
      </div>
      <p role="status" className={sent ? "bg-ink px-(--gutter) py-2 font-medium text-white" : "sr-only"}>
        {sent && "Now press send in WhatsApp to finish."}
      </p>
    </form>
  );
}
