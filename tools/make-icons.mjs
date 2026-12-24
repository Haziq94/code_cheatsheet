// Draws the app icons in public/icons/ from public/icon.svg. Run with `npm run icons` after changing the SVG.
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const pub = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "public");
const BACKGROUND = "#4f5b93";

// Phones crop a maskable icon to their own shape, so its artwork stays away from the edges.
const icons = [
  { file: "icon-192.png", size: 192, padding: 0 },
  { file: "icon-512.png", size: 512, padding: 0 },
  { file: "icon-maskable-512.png", size: 512, padding: 64, solid: true },
  { file: "apple-touch-icon.png", size: 180, padding: 0, solid: true },
];

for (const { file, size, padding, solid } of icons) {
  const art = await sharp(path.join(pub, "icon.svg"), { density: 600 })
    .resize(size - padding * 2)
    .png()
    .toBuffer();
  const background = solid ? BACKGROUND : { r: 0, g: 0, b: 0, alpha: 0 };
  await sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite([{ input: art }])
    .png()
    .toFile(path.join(pub, "icons", file));
  console.log(`public/icons/${file}`);
}
