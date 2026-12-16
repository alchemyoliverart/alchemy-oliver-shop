// Makes the small square thumbnails shown next to each title in the
// homepage "available prints" list: public/thumbs/print-<id>.webp
import sharp from 'sharp';
import { mkdirSync } from 'fs';
import projects from '../src/projects.js';

const PUBLIC_DIR = new URL('../public', import.meta.url).pathname;
mkdirSync(`${PUBLIC_DIR}/thumbs`, { recursive: true });

for (const p of projects) {
  const out = `${PUBLIC_DIR}/thumbs/print-${p.id}.webp`;
  await sharp(`${PUBLIC_DIR}${p.images[0]}`)
    .resize(96, 96, { fit: 'cover' })
    .webp({ quality: 80 })
    .toFile(out);
  console.log(out);
}
