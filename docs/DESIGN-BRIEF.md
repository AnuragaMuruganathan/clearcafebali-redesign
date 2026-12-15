# Clear Cafe: design brief

Based on the public pages of clearcafebali.com, the cafe's logo and its printed menu (PDF).

## The business

A garden cafe at Jl. Hanoman No. 8, Ubud, Bali. Mostly vegetarian, vegan and raw food, with some seafood. Open daily 8:00 to 23:00, last order 22:00. The menu has 137 dishes and drinks from 10K to 100K rupiah. Google rating: 4.3 from 4,583 reviews when the site was read.

**Main goal of the site:** get someone to choose a dish, then book or walk in.

## Audience

- Travellers in Ubud who eat vegan, vegetarian or raw, often choosing on a phone while out
- Yoga and wellness visitors who care where food comes from
- Families (there is a kids menu)
- Residents who come for chess afternoons and the Bahasa Indonesia class

## Brand identity

The logo is the strongest asset: a tapered doorway made of lime and green planes on a magenta, plum and orchid base. The cafe repeats the shape in its building and calls it a portal. Tone is warm, playful and sincere.

## Problems on the original site

1. The logo's colours are missing. The site is mostly a generic sage green.
2. Several typefaces compete, including system fallbacks in the navigation.
3. Every section is the same card grid.
4. 39 of the 137 dishes show a green block instead of a photo.
5. Some text sits on busy photos and cannot be read.
6. The About, Chess Day and Bahasa class pages are empty.
7. Item pages show prices as "Rp 100000 K".
8. The menu is split over 10 pages with no search, and has no combined dietary filter.
9. No booking form. Tax and service are not mentioned.
10. The best stories (where ingredients come from, guest quotes) exist only in the PDF.

## Style

All 120 styles were scored against seven weighted criteria. See [STYLE-EVALUATION.md](STYLE-EVALUATION.md).

- **Primary: Mid-Century Modern (95.6).** The logo already is this style: flat colour planes, a simple geometric outline, warm optimism.
- **Complementary: Biophilic Design (85.6).** The garden, plants and daylight are the reason people stay. It decides the photography and the greens.

| Considered | Score | Why not |
|---|---|---|
| Contemporary Editorial | 74.4 | Calm and tasteful, but loses the playfulness and the colour |
| Organic Modernism | 73.9 | Soft blobs would fight the straight, tapered logo |
| Geometric Minimalism | 72.8 | Right shapes, too cold for a cafe |

## System

- **Idea:** the site is built the way the logo is. Sections are colour planes on a magenta base, and photos are seen through the doorway.
- **Colour:** lime `#8fc742`, soft lime `#a4d069`, leaf `#6cbd45`, magenta `#ae218d`, plum `#702061`, orchid `#c567a9`, all sampled from the logo. Ink `#182319` and paper `#fbfaf5` for reading.
- **Type:** Gordita only, in three weights. It is the cafe's own web font.
- **Layout:** asymmetric planes that meet edge to edge. Joints between blocks are 0 or 5 px. On laptops every section fills exactly one screen, and the last one shares its screen with the footer.
- **Motion:** GSAP handles scroll: the revolving ring of dishes, blinds that turn into a photo, the doorway opening onto the garden, the folding screen, plates rolling in, the round door and the route on the map. Three.js gives those same objects real depth, light and shadow, adds marigolds and a chess game, and turns the route map into a raised island. Each one stays inside its own section. Framer Motion handles changes of state, such as garden views, ingredients and days. Slideshows have no play or pause button and no numbers; they wait while someone points at them. Nothing pins or traps the scroll, and reduced motion is respected.

## Booking

The last section is a booking board made of colour planes: a round table that gets one plate per guest, the next seven days plus a calendar for any other day, slats for the half hour, then the name. It opens WhatsApp with the message written. Days and past times follow the clock in Ubud, and the last time offered is last order.

## Accessibility

Text contrast is 4.5:1 or better on every brand colour. Focus rings are visible on every background. The ring, menu, garden views and phone menu work by keyboard. Touch targets are at least 44 px. The menu can be read without JavaScript.

## To confirm with the cafe

**Prices differ between the website and the PDF.** The new site uses the website prices.

| Dish | Website | PDF |
|---|---|---|
| Huevos Rancheros | 55K | 65K |
| Breakfast Burrito | 60K | 75K |
| Peanut Butter & Jelly | 40K | 45K |
| Snoopy's Mac | 40K | 45K |

- The web address of the Cassava Pancakes page says "buckwheat". The name is the same on the website and in the PDF.
- The chess photo looks like a stock picture. The 3D board now replaces it for most visitors, but it still shows where 3D is off. A real photo of a game at the cafe would be better.
- The quotes by Michael Franti and Linda Garland are excerpts from the printed menu.
- Some items are only in the PDF, so they are not on the new menu, for example the smoothie bowls.
- 39 dishes have no photo. The full menu is a text list, so this does not show.
- Health claims in dish descriptions are the cafe's own words and have not been checked.
- The Google rating is a snapshot and needs updating by hand.
- Confirm the Gordita web licence covers the new site.
- The largest logo available is 300 x 380 px. A vector file would be sharper.
