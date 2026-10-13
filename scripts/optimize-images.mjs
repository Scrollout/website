// One-off, committed for reproducibility (not part of the build). Originals live in assets/img-src
// (not deployed); the optimized WebP files land in public/img. Run with no host install:
//   docker run --rm --user $(id -u):$(id -g) -e HOME=/tmp -v $PWD:/work -w /work node:22 \
//     sh -c 'npm i --prefix /tmp/sh sharp >/dev/null && SHARP_FROM=/tmp/sh/x.js node scripts/optimize-images.mjs'
import { createRequire } from 'node:module';
import { readdirSync, mkdirSync, statSync } from 'node:fs';
import { parse } from 'node:path';

const sharp = createRequire(process.env.SHARP_FROM ?? import.meta.url)('sharp');
const src = 'assets/img-src';
const out = 'public/img';
mkdirSync(out, { recursive: true });

// name -> output widths (px); the largest is the default src, smaller ones feed srcset
const plan = {
  'ui-update': [480, 720, 960], // hero (LCP) is shown ~540 CSS px wide on desktop, full width on phones
  logo: [220], // shown at 110x48
  vbspam: [172], // shown at 86x129
};
const prose = [440, 720, 1000]; // documentation screenshots: column is ~700 CSS px; 440 = gallery thumbnail (opens the 1000 px file); 720 feeds the docs srcset (phones, 1x desktop)

for (const f of readdirSync(src)) {
  const { name } = parse(f);
  const widths = plan[name] ?? prose;
  for (const w of widths) {
    const img = sharp(`${src}/${f}`);
    const { width } = await img.metadata();
    const file = w === Math.max(...widths) ? `${name}.webp` : `${name}-${w}.webp`;
    await img.resize({ width: Math.min(w, width) }).webp({ quality: name === 'logo' ? 90 : w === 440 ? 68 : 78, effort: 6 }).toFile(`${out}/${file}`);
    console.log(file, Math.round(statSync(`${out}/${file}`).size / 1024) + ' KB');
  }
}
