import data from "./menu.json";

export type Dish = {
  slug: string;
  name: string;
  price: string;
  desc: string;
  img: string | null;
  section: string;
  fav: boolean;
  diet: string[];
  variants: { name: string; price: number }[];
};

export const DISHES = data as Dish[];

export type Section = { id: string; label: string; kind: "food" | "drinks"; note?: string };

export const SECTIONS: Section[] = [
  { id: "breakfast", label: "Breakfast", kind: "food" },
  { id: "eggs", label: "Egg delux", kind: "food" },
  { id: "pancakes", label: "Pancakes", kind: "food" },
  { id: "sides", label: "Sides", kind: "food" },
  { id: "locals-choice", label: "Locals’ choice", kind: "food" },
  { id: "small-plates", label: "Small plates", kind: "food" },
  { id: "soups", label: "Soups", kind: "food" },
  { id: "salads", label: "Salads", kind: "food" },
  { id: "sandwiches-wraps", label: "Sandwiches & wraps", kind: "food" },
  { id: "world-flavors", label: "World flavors", kind: "food" },
  { id: "sushi", label: "Sushi", kind: "food" },
  { id: "pasta", label: "Pasta", kind: "food" },
  { id: "seafood", label: "Seafood", kind: "food" },
  { id: "kids", label: "Kids meal", kind: "food" },
  { id: "desserts", label: "Desserts", kind: "food" },
  { id: "hot-drinks", label: "Hot specialities", kind: "drinks" },
  { id: "juices", label: "Juicy juices", kind: "drinks" },
  { id: "frosty-drinks", label: "Frosty drinks", kind: "drinks" },
  { id: "blended-drinks", label: "Blended drinks", kind: "drinks" },
  { id: "tonics-elixirs", label: "Tonics & elixirs", kind: "drinks" },
  { id: "power-drinks", label: "Power drinks", kind: "drinks" },
  { id: "ice-tea", label: "Ice tea", kind: "drinks" },
  { id: "shakes-kombucha", label: "Shakes, kombucha & water", kind: "drinks" },
];

export type DietId = "favorite" | "vegan" | "vegetarian" | "vegan-option" | "spicy" | "nut-free";

export const DIETS: { id: DietId; label: string; icon?: string }[] = [
  { id: "favorite", label: "Clear’s favorites", icon: "/brand/favorite.png" },
  { id: "vegan", label: "Vegan", icon: "/brand/vegan.png" },
  { id: "vegetarian", label: "Vegetarian", icon: "/brand/vegetarian.png" },
  { id: "vegan-option", label: "Vegan option", icon: "/brand/vegan-option.png" },
  { id: "spicy", label: "Spicy", icon: "/brand/spicy.png" },
  { id: "nut-free", label: "Nut free" },
];

export function matchesDiet(d: Dish, id: string): boolean {
  if (id === "favorite") return d.fav;
  // every vegan dish is vegetarian too
  if (id === "vegetarian") return d.diet.includes("vegetarian") || d.diet.includes("vegan");
  return d.diet.includes(id);
}

export const dietLabels = (d: Dish) => d.diet.map((x) => (x === "gluten-free" ? "Gluten free" : DIETS.find((t) => t.id === x)?.label)).filter((x): x is string => !!x);

export const bySlug = (slug: string) => DISHES.find((d) => d.slug === slug);
