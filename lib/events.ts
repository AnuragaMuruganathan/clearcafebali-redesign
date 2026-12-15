export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

export const CHESS = {
  id: "chess",
  name: "Chess Day",
  days: ["Monday", "Thursday"],
  when: "Mondays and Thursdays, 2 pm to 4 pm",
  text: "",
  img: "chess",
  alt: "Wooden chess pieces set up on a board",
  tone: "bg-magenta text-white on-dark",
  button: "btn-paper",
};

export const BAHASA = {
  id: "bahasa",
  name: "Bahasa class",
  days: ["Saturday"],
  when: "Saturdays, 10 am to 11:30 am",
  text: "75K per class, one drink included.",
  img: "bahasa-poster",
  alt: "Drawing of a smiling group of people, from the class poster",
  tone: "bg-orchid text-ink",
  button: "btn-ink",
};

export const EVENTS = [CHESS, BAHASA];
export const eventOn = (day: string) => EVENTS.find((e) => e.days.includes(day));
