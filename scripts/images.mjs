// Turns the full-size photos in assets-original/ into small files for the site.
// Run `npm run images` after adding or replacing a photo. Originals are never deployed.
import { mkdir, readdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

sharp.cache(false);
const SRC = "assets-original";
const OUT = "public/img";
// dishes are never drawn wider than about 700 CSS px; only garden views fill the screen
const WIDTHS = { dish: [360, 720, 1080], place: [480, 960, 1440] };
// shares of the original: left, top, width, height. The class poster is cut to its drawing.
const CROP = { "bahasa-poster": [0, 0.335, 0.603, 0.665] };

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
const manifest = {};
let total = 0;
for (const file of (await readdir(SRC)).sort()) {
  const { name, ext } = path.parse(file);
  if (!/^\.(jpe?g|png|webp)$/i.test(ext)) continue;
  const kind = name.split("-")[0];
  const id = name.slice(kind.length + 1);
  let base = sharp(`${SRC}/${file}`, { limitInputPixels: false }).rotate();
  if (CROP[id]) {
    const { width, height } = await base.metadata();
    const [l, t, w, h] = CROP[id];
    base = sharp(await base.extract({ left: Math.round(l * width), top: Math.round(t * height), width: Math.floor(w * width), height: Math.floor(h * height) }).toBuffer());
  }
  const meta = await base.metadata();
  const widths = WIDTHS[kind].filter((w) => w < meta.width * 1.05);
  if (!widths.length) widths.push(meta.width);
  for (const w of widths) {
    const size = Math.min(w, meta.width);
    await base
      .clone()
      .resize({ width: size })
      .avif({ quality: w > 1080 ? 45 : 50, effort: 6 })
      .toFile(`${OUT}/${id}-${w}.avif`);
  }
  const mid = Math.min(640, meta.width);
  await base.clone().resize({ width: mid }).webp({ quality: 62, effort: 6 }).toFile(`${OUT}/${id}.webp`);
  manifest[id] = { w: mid, h: Math.round((mid * meta.height) / meta.width), widths };
}
for (const f of await readdir(OUT)) total += (await stat(`${OUT}/${f}`)).size;
await writeFile("lib/images.json", JSON.stringify(manifest, null, 1) + "\n");
console.log(`${Object.keys(manifest).length} photos, ${(total / 1048576).toFixed(2)} MB`);
