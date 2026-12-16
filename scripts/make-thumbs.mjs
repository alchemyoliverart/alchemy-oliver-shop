// Makes the small square thumbnails shown next to each title in the
// homepage "available prints" list: public/thumbs/print-<id>.webp
// Reads each print's id and first image straight from src/projects.js.
import sharp from 'sharp';
import { mkdirSync, readFileSync } from 'fs';

const PUBLIC_DIR = new URL('../public', import.meta.url).pathname;
const source = readFileSync(new URL('../src/projects.js', import.meta.url), 'utf8');
const prints = [...source.matchAll(/id:\s*(\d+)[^\n]*\n\s*images:\s*\[\s*'([^']+)'/g)]
  .map(([, id, image]) => ({ id, image }));

mkdirSync(`${PUBLIC_DIR}/thumbs`, { recursive: true });
for (const { id, image } of prints) {
  const out = `${PUBLIC_DIR}/thumbs/print-${id}.webp`;
  await sharp(`${PUBLIC_DIR}${image}`).resize(96, 96, { fit: 'cover' }).webp({ quality: 80 }).toFile(out);
  console.log(out);
}
