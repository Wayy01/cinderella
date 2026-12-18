// Regenerates the raster brand files (social preview, touch icon, favicon, app icons) from the
// vector logo. Run with `bun scripts/brand-assets.ts` after changing the logo or the cover photo.
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { LOGO_MONOGRAM, LOGO_TAGLINE, LOGO_WORDMARK } from "../src/components/brand/logo-paths";

const PAPER = "#f4eee6";
const INK = "#20271f";
const GOLD = "#c59a5f";
const BRONZE = "#855220";

type Mark = { w: number; h: number; d: string };

/** One logo piece, scaled to `width` and placed at (x, y) inside a larger SVG. */
const piece = (mark: Mark, x: number, y: number, width: number, fill: string) => {
  const height = (width * mark.h) / mark.w;
  return `<svg x="${x}" y="${y}" width="${width}" height="${height}" viewBox="0 0 ${mark.w} ${mark.h}"><path fill="${fill}" fill-rule="evenodd" d="${mark.d}"/></svg>`;
};

async function icon(size: number, padding: number) {
  const inner = size * (1 - padding * 2);
  const width = (inner * LOGO_MONOGRAM.w) / LOGO_MONOGRAM.h;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="100%" height="100%" fill="${INK}"/>${piece(LOGO_MONOGRAM, (size - width) / 2, size * padding, width, GOLD)}</svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

/** A single PNG wrapped in the ICO container, which every browser accepts. */
function ico(png: Buffer, size: number) {
  const header = Buffer.alloc(22);
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // one image
  header.writeUInt8(size, 6);
  header.writeUInt8(size, 7);
  header.writeUInt16LE(1, 10); // colour planes
  header.writeUInt16LE(32, 12); // bits per pixel
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(22, 18); // offset of the image data
  return Buffer.concat([header, png]);
}

async function socialPreview() {
  const width = 1200;
  const height = 630;
  const panel = 500;
  const photo = await sharp("src/assets/salon/wash-station.jpg")
    .resize(width - panel, height, { fit: "cover", position: "centre" })
    .toBuffer();
  const wordmark = 360;
  const left = (panel - wordmark) / 2;
  const logo = `<svg xmlns="http://www.w3.org/2000/svg" width="${panel}" height="${height}">
    ${piece(LOGO_MONOGRAM, (panel - 92) / 2, 168, 92, BRONZE)}
    ${piece(LOGO_WORDMARK, left, 330, wordmark, INK)}
    ${piece(LOGO_TAGLINE, (panel - 140) / 2, 418, 140, INK)}
  </svg>`;

  return sharp({ create: { width, height, channels: 3, background: PAPER } })
    .composite([
      { input: photo, left: panel, top: 0 },
      { input: Buffer.from(logo), left: 0, top: 0 },
    ])
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();
}

await mkdir("public/icons", { recursive: true });
await writeFile("src/app/(site)/opengraph-image.jpg", await socialPreview());
await writeFile("src/app/apple-icon.png", await icon(180, 0.18));
await writeFile("src/app/favicon.ico", ico(await icon(48, 0.14), 48));
await writeFile("public/icons/icon-192.png", await icon(192, 0.2));
await writeFile("public/icons/icon-512.png", await icon(512, 0.2));
console.log("Brand assets written.");
