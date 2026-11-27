import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SOURCE_DIR = path.resolve('assets/originals');
const OUTPUT_DIR = path.resolve('public/images');

const GALLERY_IMAGES = [
  'Living_Room1.jpg',
  'Living_Room2.jpg',
  'Living_Room3.jpg',
  'Living_Room4.jpg',
  'Living_Room5.jpg',
  'Balcony1.jpg',
  'Balcony2.jpg',
  'Balcony3.jpg',
  'Balcony4.jpg',
  'Bedroom.jpg',
  'Bedroom2.jpg',
  'Bedroom3.jpg',
  'Kitchen.jpg',
  'Kitchen2.jpg',
  'Kitchen3.jpg',
  'Bathroom2.jpg',
  'Bathroom1.jpg',
  'Bathroom3.jpg',
  'Outside1.jpg',
];

async function run() {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });

  // 1. Hero Panorama -> responsive WebP (1920w, 1024w) + OG 1200x630 JPG
  const heroInput = path.join(SOURCE_DIR, 'Pefkochori_Panorama.jpg');
  await sharp(heroInput)
    .resize({ width: 1920, withoutEnlargement: true })
    .webp({ quality: 82, effort: 5 })
    .toFile(path.join(OUTPUT_DIR, 'hero-1920.webp'));

  await sharp(heroInput)
    .resize({ width: 1024, withoutEnlargement: true })
    .webp({ quality: 80, effort: 5 })
    .toFile(path.join(OUTPUT_DIR, 'hero-1024.webp'));

  await sharp(heroInput)
    .resize(1200, 630, { fit: 'cover', position: 'center' })
    .jpeg({ quality: 82, progressive: true, mozjpeg: true })
    .toFile(path.join(OUTPUT_DIR, 'og-image.jpg'));

  // 2. Room & Arrival Photos -> 1280px WebP + 720px mobile WebP
  for (const filename of GALLERY_IMAGES) {
    const inputPath = path.join(SOURCE_DIR, filename);
    const baseName = path.parse(filename).name;

    const meta = await sharp(inputPath).metadata();
    const isPortrait = (meta.height || 0) > (meta.width || 0);

    await sharp(inputPath)
      .rotate()
      .resize(
        isPortrait
          ? { height: 1280, withoutEnlargement: true }
          : { width: 1280, withoutEnlargement: true }
      )
      .webp({ quality: 82, effort: 5 })
      .toFile(path.join(OUTPUT_DIR, `${baseName}.webp`));

    await sharp(inputPath)
      .rotate()
      .resize(
        isPortrait
          ? { height: 720, withoutEnlargement: true }
          : { width: 720, withoutEnlargement: true }
      )
      .webp({ quality: 78, effort: 5 })
      .toFile(path.join(OUTPUT_DIR, `${baseName}-sm.webp`));
  }

  // 3. iPhone / iPad home-screen icon from the SVG favicon
  await sharp(path.resolve('public/favicon.svg'), { density: 300 })
    .resize(180, 180)
    .png()
    .toFile(path.resolve('public/apple-touch-icon.png'));

  const files = await fs.readdir(OUTPUT_DIR);
  let totalBytes = 0;
  for (const f of files.sort()) {
    const stat = await fs.stat(path.join(OUTPUT_DIR, f));
    totalBytes += stat.size;
    console.log(`${f.padEnd(26)} ${(stat.size / 1024).toFixed(1).padStart(7)} KB`);
  }
  console.log(`\nTotal public/images size: ${(totalBytes / 1024 / 1024).toFixed(2)} MB (${files.length} files)`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
