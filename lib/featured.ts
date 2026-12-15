import { bySlug } from "./menu";

export type Pick = { slug: string; name: string; price: string; desc: string; img: string };

const GROUPS: [string, string[]][] = [
  ["Breakfast", ["huevos-rancheros", "tropical-fruit-campur", "old-fashioned-buttermilk-pancakes", "breakfast-burrito", "raw-sprouted-granola-greenola"]],
  ["Small plates", ["trinity-hummus-plate", "jackfruit-nachos", "super-salad", "clear-kale-salad", "grand-puri-salad"]],
  ["Mains", ["dragon-bowl", "sushi-roll-in-a-bowl", "golden-temple-curry", "nasi-campur", "sunshine-tuna"]],
  ["Desserts", ["chocolate-platinum", "mudslide-raw-pie", "ice-cream-vanilla-or-vegan-coconut", "brownie-a-la-mode", "raw-chocolate-pie"]],
  ["Drinks", ["strawberry-dream", "mangga-mile-seasonal", "green-clean", "cool-rain", "latte"]],
];

/** Two lines at most, ending on a whole ingredient. The full menu has the complete text. */
const short = (text: string, max = 84) => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max + 1);
  const end = Math.max(cut.lastIndexOf(","), cut.lastIndexOf("."), cut.lastIndexOf(" &"), cut.lastIndexOf(" with "));
  return cut.slice(0, end > 24 ? end : cut.lastIndexOf(" ")).replace(/[,.]$/, "");
};

const pick = (slug: string): Pick => {
  const d = bySlug(slug);
  if (!d?.img) throw new Error(`No dish with a photo called ${slug}`);
  return { slug, name: d.name.replace(/ \(.+\)$/, ""), price: d.price, desc: short(d.desc), img: d.img.replace(".webp", "") };
};

/** Five dishes for each group on the page. The other dishes are in the full menu. */
export const FEATURED = GROUPS.map(([label, slugs]) => ({ label, dishes: slugs.map(pick) }));

export const RING = ["dragon-bowl", "green-clean", "jackfruit-nachos", "sunshine-tuna", "mangga-mile-seasonal", "golden-temple-curry", "tropical-fruit-campur", "strawberry-dream", "sushi-roll-in-a-bowl", "latte"].map(
  pick,
);
