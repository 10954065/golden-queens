#!/usr/bin/env node
/**
 * Golden Queens SC — brand & photography asset pipeline.
 *
 * Reads the club's original files from /assets-source (git-ignored), and writes
 * web-ready, metadata-free copies into /public plus a typed manifest at
 * src/content/photos.json.
 *
 *   npm run assets
 *
 * Why: originals can carry EXIF data (camera, time, location). sharp strips all
 * metadata on output by default, so committed images never leak it.
 *
 * To add or replace a photo: drop the original into assets-source/photos, add
 * an entry to PHOTOS below (unique slug, descriptive alt text), and re-run.
 * Alt text describes the action only. Never name individual players here.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC_PHOTOS = path.join(ROOT, "assets-source", "photos");
const SRC_CREST = path.join(ROOT, "assets-source", "brand", "crest-original.png");
const OUT_PHOTOS = path.join(ROOT, "public", "images", "club");
const OUT_BRAND = path.join(ROOT, "public", "brand");
const OUT_APP = path.join(ROOT, "src", "app");
const MANIFEST = path.join(ROOT, "src", "content", "photos.json");

const MAX_EDGE = 1600;
const JPEG_QUALITY = 82;
const NAVY = { r: 7, g: 17, b: 43, alpha: 1 };

/**
 * Curated club photography. `focus` is a CSS object-position hint used when
 * the image is cropped into different aspect ratios.
 */
const PHOTOS = [
  // Match action
  { slug: "match-duel", file: "IMG_0285.jpg.jpeg", focus: "50% 45%", tags: ["match", "hero"], alt: "A Golden Queens player in the navy and orange club kit shields the ball from an opponent during a game." },
  { slug: "match-pressing", file: "IMG_0281.jpg.jpeg", focus: "45% 40%", tags: ["match"], alt: "Players chase the ball across the artificial pitch during a competitive game." },
  { slug: "match-contest", file: "IMG_0283.jpg.jpeg", focus: "50% 40%", tags: ["match"], alt: "Players contest possession near the touchline during a game." },
  // Club kit & training
  { slug: "number-ten", file: "WhatsApp Image 2026-12-13 at 12.49.45 PM (2).jpeg", focus: "55% 45%", tags: ["training", "hero"], alt: "A player wearing the number ten in the navy club kit drives forward with the ball." },
  { slug: "sprint", file: "WhatsApp Image 2026-12-13 at 12.49.45 PM.jpeg", focus: "55% 35%", tags: ["training", "hero"], alt: "A player in the navy and orange club kit sprints towards the camera during a drill." },
  { slug: "cone-drill", file: "WhatsApp Image 2026-12-13 at 12.49.45 PM (3).jpeg", focus: "50% 45%", tags: ["training"], alt: "Players work through a cone dribbling drill in front of the stands." },
  { slug: "cone-drill-2", file: "WhatsApp Image 2026-12-13 at 12.49.45 PM (4).jpeg", focus: "50% 45%", tags: ["training"], alt: "Players in club kit move through a passing and dribbling drill." },
  { slug: "first-touch", file: "WhatsApp Image 2026-12-13 at 12.49.46 PM.jpeg", focus: "50% 50%", tags: ["training"], alt: "A player controls the ball with her first touch during a technical session." },
  { slug: "ball-mastery", file: "WhatsApp Image 2026-12-13 at 12.53.54 PM (3).jpeg", focus: "50% 50%", tags: ["training"], alt: "A player works on close ball control at the edge of the penalty area." },
  { slug: "technique-yellow", file: "WhatsApp Image 2026-12-13 at 1.02.34 PM (5).jpeg", focus: "50% 45%", tags: ["training"], alt: "A player in a yellow training top steps over the ball during a technique drill." },
  { slug: "technique-turn", file: "WhatsApp Image 2026-12-13 at 1.02.35 PM (3).jpeg", focus: "50% 50%", tags: ["training"], alt: "A player turns with the ball during an individual technique exercise." },
  { slug: "dribble", file: "WhatsApp Image 2026-12-13 at 1.02.34 PM (1).jpeg", focus: "45% 55%", tags: ["training"], alt: "A player dribbles across the pitch during training." },
  { slug: "striking", file: "WhatsApp Image 2026-12-13 at 12.56.41 PM (1).jpeg", focus: "55% 50%", tags: ["training"], alt: "A player strikes the ball while a teammate looks on." },
  { slug: "running-with-ball", file: "WhatsApp Image 2026-12-13 at 12.56.46 PM (1).jpeg", focus: "50% 50%", tags: ["training"], alt: "A player in a green bib runs with the ball during a small-sided game." },
  { slug: "evening-session", file: "WhatsApp Image 2026-12-13 at 12.56.47 PM (4).jpeg", focus: "40% 55%", tags: ["training"], alt: "A player in a red training top moves the ball in the evening light." },
  { slug: "attacking-run", file: "WhatsApp Image 2026-12-13 at 1.02.37 PM (5).jpeg", focus: "50% 50%", tags: ["training"], alt: "A player carries the ball forward during an attacking exercise." },
  // Physical preparation
  { slug: "agility-hurdles", file: "WhatsApp Image 2026-12-13 at 12.56.50 PM.jpeg", focus: "45% 55%", tags: ["training", "physical"], alt: "A player steps through mini hurdles during an agility and footwork drill." },
  { slug: "agility-jump", file: "WhatsApp Image 2026-12-13 at 1.02.27 PM (3).jpeg", focus: "50% 45%", tags: ["training", "physical"], alt: "A player jumps over a hurdle during plyometric training." },
  { slug: "agility-poles", file: "WhatsApp Image 2026-12-13 at 12.56.49 PM (3).jpeg", focus: "45% 50%", tags: ["training", "physical"], alt: "A player cuts around a pole during a change-of-direction drill." },
  { slug: "strength-plate", file: "WhatsApp Image 2026-12-13 at 1.02.27 PM (1).jpeg", focus: "45% 35%", tags: ["physical", "welfare"], alt: "A smiling player holds a weight plate during a strength and conditioning session." },
  { slug: "strength-press", file: "WhatsApp Image 2026-12-13 at 1.02.36 PM (4).jpeg", focus: "50% 35%", tags: ["physical"], alt: "A player presses a barbell overhead during strength training." },
  { slug: "strength-focus", file: "WhatsApp Image 2026-12-13 at 1.02.36 PM.jpeg", focus: "50% 40%", tags: ["physical"], alt: "A player concentrates while holding a barbell at shoulder height." },
  { slug: "strength-dumbbells", file: "WhatsApp Image 2026-12-13 at 1.02.39 PM (1).jpeg", focus: "50% 35%", tags: ["physical"], alt: "A player in a navy training shirt holds two dumbbells during conditioning work." },
  { slug: "strength-overhead", file: "WhatsApp Image 2026-12-13 at 12.53.57 PM (2).jpeg", focus: "50% 40%", tags: ["physical"], alt: "A player holds a barbell overhead during an outdoor strength session." },
  // Recovery & welfare
  { slug: "stretching", file: "WhatsApp Image 2026-12-13 at 1.02.27 PM (4).jpeg", focus: "45% 55%", tags: ["welfare", "training"], alt: "Players stretch together on the pitch after training." },
  { slug: "recovery", file: "WhatsApp Image 2026-12-13 at 1.02.33 PM (1).jpeg", focus: "50% 50%", tags: ["welfare"], alt: "A player rests on the pitch during a recovery break." },
  { slug: "cool-down", file: "WhatsApp Image 2026-12-13 at 1.02.33 PM (2).jpeg", focus: "50% 50%", tags: ["welfare"], alt: "A player sits on the pitch during a cool-down." },
  // Portraits & joy
  { slug: "portrait-smile", file: "WhatsApp Image 2026-12-13 at 1.02.36 PM (1).jpeg", focus: "50% 30%", tags: ["portrait"], alt: "A Golden Queens player smiles broadly at the camera." },
  { slug: "portrait-laugh", file: "WhatsApp Image 2026-12-13 at 12.56.42 PM.jpeg", focus: "35% 50%", tags: ["portrait", "welfare"], alt: "A player in an orange training bib laughs during a break in training." },
  { slug: "portrait-pitchside", file: "WhatsApp Image 2026-12-13 at 1.02.25 PM.jpeg", focus: "45% 40%", tags: ["portrait"], alt: "A player in a red training shirt smiles from the side of the pitch." },
  { slug: "portrait-seated", file: "WhatsApp Image 2026-12-13 at 1.02.35 PM (2).jpeg", focus: "45% 55%", tags: ["portrait", "recruitment"], alt: "A young player sits on the pitch looking towards the camera." },
  { slug: "portrait-focus", file: "WhatsApp Image 2026-12-13 at 12.53.54 PM (2).jpeg", focus: "40% 40%", tags: ["portrait"], alt: "A player in a blue bib smiles while stretching on the pitch." },
  { slug: "portrait-joy", file: "WhatsApp Image 2026-12-13 at 12.56.48 PM (4).jpeg", focus: "45% 40%", tags: ["portrait"], alt: "A player laughs with teammates during a training session." },
  { slug: "portrait-walk", file: "WhatsApp Image 2026-12-13 at 12.56.49 PM (1).jpeg", focus: "50% 35%", tags: ["portrait"], alt: "A smiling player walks across the pitch." },
  { slug: "celebration", file: "WhatsApp Image 2026-12-13 at 1.02.36 PM (5).jpeg", focus: "50% 40%", tags: ["portrait"], alt: "A player celebrates during training." },
  // Unity & team
  { slug: "squad-lineup", file: "WhatsApp Image 2026-12-13 at 12.49.44 PM (2).jpeg", focus: "50% 60%", tags: ["team", "hero"], alt: "The Golden Queens squad lines up in the navy and orange club kit on the pitch." },
  { slug: "squad-lineup-close", file: "WhatsApp Image 2026-12-13 at 12.49.43 PM.jpeg", focus: "50% 60%", tags: ["team"], alt: "Golden Queens players pose together for a team photograph in club kit." },
  { slug: "teammates", file: "WhatsApp Image 2026-12-13 at 12.53.57 PM (3).jpeg", focus: "50% 40%", tags: ["unity", "welfare"], alt: "Three teammates rest together against a wall between training exercises." },
  { slug: "group-session", file: "WhatsApp Image 2026-12-13 at 12.56.48 PM (1).jpeg", focus: "50% 55%", tags: ["unity", "training"], alt: "A group of players gathers for instructions at the start of a training session." },
  { slug: "group-session-2", file: "WhatsApp Image 2026-12-13 at 12.56.48 PM (2).jpeg", focus: "50% 55%", tags: ["unity", "training"], alt: "Players line up with footballs during a group training session." },
  { slug: "group-drill", file: "WhatsApp Image 2026-12-13 at 1.02.35 PM (1).jpeg", focus: "50% 50%", tags: ["unity", "training"], alt: "Players work together during a small-group passing drill." },
  { slug: "high-five", file: "WhatsApp Image 2026-12-13 at 12.56.45 PM.jpeg", focus: "45% 40%", tags: ["unity"], alt: "Players celebrate together during a training game." },
  { slug: "night-huddle", file: "WhatsApp Image 2026-12-13 at 12.53.29 PM.jpeg", focus: "50% 60%", tags: ["unity", "training", "night"], alt: "Players gather in a circle under floodlights during an evening session." },
  { slug: "night-session", file: "WhatsApp Image 2026-12-13 at 12.53.35 PM.jpeg", focus: "50% 60%", tags: ["unity", "training", "night"], alt: "Players listen to instructions under the floodlights at night." },
  { slug: "warm-up", file: "WhatsApp Image 2026-12-13 at 1.02.38 PM.jpeg", focus: "50% 50%", tags: ["training"], alt: "Players warm up with footballs before a session." },
];

async function blurDataURL(input) {
  const buf = await sharp(input).resize(16, 16, { fit: "inside" }).webp({ quality: 40 }).toBuffer();
  return `data:image/webp;base64,${buf.toString("base64")}`;
}

async function processPhotos() {
  await mkdir(OUT_PHOTOS, { recursive: true });
  const slugs = new Set();
  const manifest = {};
  for (const p of PHOTOS) {
    if (slugs.has(p.slug)) throw new Error(`Duplicate slug: ${p.slug}`);
    slugs.add(p.slug);
    const input = path.join(SRC_PHOTOS, p.file);
    if (!existsSync(input)) throw new Error(`Missing source photo for ${p.slug}: ${p.file}`);
    const pipeline = sharp(input).rotate().resize(MAX_EDGE, MAX_EDGE, { fit: "inside", withoutEnlargement: true });
    const out = path.join(OUT_PHOTOS, `${p.slug}.jpg`);
    const info = await pipeline.clone().jpeg({ quality: JPEG_QUALITY, mozjpeg: true, progressive: true }).toFile(out);
    manifest[p.slug] = {
      src: `/images/club/${p.slug}.jpg`,
      width: info.width,
      height: info.height,
      alt: p.alt,
      focus: p.focus,
      tags: p.tags,
      blurDataURL: await blurDataURL(await pipeline.clone().toBuffer()),
    };
    console.log(`  ✓ ${p.slug.padEnd(22)} ${info.width}×${info.height}  ${(info.size / 1024).toFixed(0)} KB`);
  }
  await mkdir(path.dirname(MANIFEST), { recursive: true });
  await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`  → ${PHOTOS.length} photos, manifest at src/content/photos.json`);
}

/** Finds the crest's outer radius by scanning the middle row for non-white pixels. */
async function detectCrestRadius(input) {
  const { data, info } = await sharp(input).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const y = Math.floor(info.height / 2);
  for (let x = 0; x < info.width / 2; x++) {
    const i = (y * info.width + x) * info.channels;
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    if (r < 235 || g < 235 || b < 235) return { radius: info.width / 2 - x, size: info.width };
  }
  throw new Error("Could not detect crest edge");
}

async function processCrest() {
  if (!existsSync(SRC_CREST)) throw new Error(`Missing crest source at ${SRC_CREST}`);
  await mkdir(OUT_BRAND, { recursive: true });
  const { radius, size } = await detectCrestRadius(SRC_CREST);
  const r = radius - 1.5; // trim the anti-aliased white fringe
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="#fff"/></svg>`,
  );
  const cut = await sharp(SRC_CREST).ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  const pad = Math.ceil(size / 2 - r);
  const trimmed = await sharp(cut)
    .extract({ left: pad, top: pad, width: size - pad * 2, height: size - pad * 2 })
    .png()
    .toBuffer();

  // Palette-quantised PNGs keep the flat-colour crest crisp at a fraction of the size.
  const PNG = { compressionLevel: 9, palette: true, quality: 92, effort: 10 };
  await sharp(trimmed).resize(800, 800).png(PNG).toFile(path.join(OUT_BRAND, "crest.png"));
  await sharp(trimmed).resize(96, 96).png(PNG).toFile(path.join(OUT_APP, "icon.png"));

  // Apple touch icon & maskable icon: crest on navy with a safe-zone margin.
  const onNavy = async (canvas, inner, file) => {
    const crest = await sharp(trimmed).resize(inner, inner).png().toBuffer();
    await sharp({ create: { width: canvas, height: canvas, channels: 4, background: NAVY } })
      .composite([{ input: crest, gravity: "centre" }])
      .png(PNG)
      .toFile(file);
  };
  await onNavy(180, 150, path.join(OUT_APP, "apple-icon.png"));
  await onNavy(512, 400, path.join(OUT_BRAND, "icon-maskable-512.png"));
  await onNavy(192, 150, path.join(OUT_BRAND, "icon-192.png"));
  console.log(`  ✓ crest (detected radius ${radius}px) → public/brand, src/app/icon.png, apple-icon.png`);
}

console.log("Processing crest…");
await processCrest();
console.log("Processing photographs…");
await processPhotos();
await readFile(MANIFEST); // sanity: manifest exists
console.log("Done.");
