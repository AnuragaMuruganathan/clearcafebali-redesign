# Clear Cafe, Ubud

Website for Clear Cafe, built with Next.js 16 (App Router), Tailwind CSS 4, GSAP, Framer Motion and Three.js. It is one static page with eight sections, plus a full-menu window.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
npm start
```

Set `NEXT_PUBLIC_SITE_URL` to the live address before building. It is used for canonical links, the sitemap and social previews.

## Where to change things

| What | File |
|---|---|
| Dishes, prices, descriptions, diets | `lib/menu.json` |
| Address, phone, hours, social links | `lib/site.ts` |
| Chess Day, Bahasa class | `lib/events.ts` |
| Ingredient origins on the map | `lib/sources.ts` |
| Featured dishes and hero dishes | `lib/featured.ts` |
| Photos | `assets-original`, then `npm run images` |
| Printed menu | `public/clear-cafe-menu.pdf` |
| Colours, type sizes, spacing | `app/globals.css` |
| Booking board, times offered | `components/Booking.tsx` |
| The doorway shape | `lib/shape.ts` |
| 3D scenes | `scenes` |

## Photos

Put full-size photos in `assets-original` as `dish-<name>.jpg` or `place-<name>.jpg`, then run `npm run images`. It writes AVIF files in up to three widths and one WebP backup to `public/img`, and updates `lib/images.json`. Commit `public/img`. The originals are ignored by Git and Vercel, so keep your own backup of them.

Next.js image optimisation is off (`images.unoptimized`), so the site never uses the Vercel image quota.

## 3D scenes

Each section except the menu has its own scene in `scenes`. They are drawn in code from the logo's doorway shape, the brand colours and the photos already on the page, so there are no model files to store. The menu doors are real page elements turned in 3D by GSAP.

| Scene | What it shows |
|---|---|
| `doors.ts` | Solid doorways with dishes on a turntable, opening on scroll |
| `blinds.ts` | Slats that turn into the photo |
| `island.ts` | Bali as a raised map that can be turned by hand |
| `garden.ts` | A walk through five doorways, then falling marigolds |
| `chess.ts` | A board playing the Italian game |
| `plates.ts` | The guest quotes on plates |
| `entrance.ts` | The round door opening onto the photo |

`components/Stage.tsx` loads a scene when its section is close, after the page has finished loading. `scenes/run.ts` draws it only while it is on screen, and lowers the resolution on slower devices. The flat version of the section (class `flat`) stays in place with reduced motion, data saver, no graphics chip, or a device that is still too slow.

## Bookings and addresses

Bookings open WhatsApp with the message already written. Nothing is stored on the site.

Addresses from the old WordPress site redirect to the matching section (see `next.config.ts`).

Design decisions are in `docs/DESIGN-BRIEF.md`; the UI and UX audit is in `audit/clearcafebali-audit.html`; the scores for all 120 styles are in `docs/STYLE-EVALUATION.md`.
