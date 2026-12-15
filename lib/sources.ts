/** Ingredient origins as printed on page 3 of the Clear Cafe menu. Coordinates match that map. */
export const UBUD = { x: 313.4, y: 465.9 };

export type Source = { id: string; place: string; what: string; text: string; dish: string; img: string; x: number; y: number; label: [number, number, "start" | "end" | "middle"] };

export const SOURCES: Source[] = [
  { id: "bedugul", place: "Bedugul", what: "Strawberries", text: "Strawberries from the fields of Bedugul.", dish: "Strawberry Dream", img: "strawberry-dream", x: 255.8, y: 384.7, label: [-8, 4, "end"] },
  { id: "singaraja", place: "Singaraja", what: "Mangos", text: "Mangos grown on the north coast.", dish: "Mangga Mile", img: "mangga-mile-seasonal", x: 269.4, y: 327.9, label: [7, 13, "start"] },
  { id: "kintamani", place: "Kintamani", what: "Greens and tangerines", text: "Organic, from Kintamani.", dish: "Orange Orbit", img: "orange-orbit", x: 342.4, y: 370.7, label: [0, -9, "middle"] },
  { id: "karangasem", place: "Karangasem", what: "Cashews", text: "Cashews from Karangasem, made into nut milk.", dish: "Mylk Shakes", img: "milk-shakes", x: 448.1, y: 437.8, label: [-8, 2, "end"] },
  { id: "klungkung", place: "Klungkung", what: "Palm sugar", text: "Palm sugar from Klungkung.", dish: "Buttermilk Pancakes", img: "old-fashioned-buttermilk-pancakes", x: 390.4, y: 470.6, label: [7, 19, "start"] },
  { id: "kedonganan", place: "Kedonganan", what: "Seafood", text: "Bought at 5 am, every other day, off the docks.", dish: "Ikan Asli", img: "ikan-asli", x: 289, y: 569.8, label: [-9, 3, "end"] },
  {
    id: "nusa-penida",
    place: "Nusa Penida",
    what: "Irish moss",
    text: "Irish moss seaweed goes into most of our drinks.",
    dish: "Chocolate Butterfly",
    img: "chocolate-butterfly",
    x: 376.9,
    y: 586.8,
    label: [0, 33, "middle"],
  },
];
