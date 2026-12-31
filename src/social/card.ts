import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { create, type Font } from 'fontkit';
import sharp from 'sharp';
import { publications, studyLabel, studyVenue, type StudyId } from '../data/publications';
import type { Language, Study } from '../data/studies';

const require = createRequire(import.meta.url);
const loadFont = (file: string) => create(readFileSync(require.resolve(file))) as Font;
const sans = loadFont('@fontsource-variable/dm-sans/files/dm-sans-latin-standard-normal.woff2');
const heading = sans.getVariation({ wght: 570, opsz: 40 });
const body = sans.getVariation({ wght: 530, opsz: 28 });
const mono = loadFont('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff');
const ink = '#171f1e';
const teal = '#006a60';

// Draw the site's fonts as paths so builds do not depend on host fonts.
function line(text: string, font: Font, size: number, x: number, y: number, color = ink) {
  const run = font.layout(text);
  const scale = size / font.unitsPerEm;
  let pen = 0;
  const paths = run.glyphs.map((glyph, i) => {
    const pos = run.positions[i];
    const left = pen + pos.xOffset;
    pen += pos.xAdvance;
    return `<path transform="translate(${left} ${pos.yOffset})" d="${glyph.path.toSVG()}"/>`;
  });
  return `<g transform="translate(${x} ${y}) scale(${scale} ${-scale})" fill="${color}">${paths.join('')}</g>`;
}

function studyTitle(title: string) {
  for (let size = 64; size >= 40; size -= 2) {
    const fits = (s: string) => heading.layout(s).advanceWidth * size / heading.unitsPerEm <= 490;
    const lines: string[] = [];
    for (const word of title.split(' ')) {
      const i = lines.length - 1;
      if (i >= 0 && fits(lines[i] + ' ' + word)) lines[i] += ' ' + word;
      else lines.push(word);
    }
    const leading = size * 1.1;
    if (lines.every(fits) && lines.length <= 4) {
      const first = 315 - (lines.length - 1) * leading / 2 + size * .32;
      return lines.map((s, i) => line(s, heading, size, 64, first + i * leading)).join('');
    }
  }
  throw new Error('Social card title is too long: ' + title);
}

const figures: Record<StudyId | 'home', string[]> = {
  home: ['dragon-05.jpg', 'dragon-20.jpg'],
  flow: ['flow-input.png', 'flow-reconstruction.png'],
  sensors: ['sensor-curvilinear.png'],
  depth: ['depth-backbone.png', 'depth-refined.png'],
  rendering: ['memorial-color-a-buffer.png', 'memorial-depth-a-buffer.png'],
  energy: ['energy-deblurring.png'],
};

async function figure(key: keyof typeof figures) {
  const panels = await Promise.all(figures[key].map(file =>
    sharp('src/assets/papers/' + file).resize(536, 508, { fit: 'inside' }).png().toBuffer({ resolveWithObject: true })
  ));
  const [{ data, info: { width, height } }, right] = panels;
  const left = 1200 - 64 - width;
  const top = Math.round((630 - height) / 2);
  if (!right) return [{ input: data, left, top }];

  // Split two registered views at the same x coordinate as the website's divider.
  const split = Math.floor(width / 2);
  const half = await sharp(right.data).extract({ left: split, top: 0, width: width - split, height }).png().toBuffer();
  return [
    { input: data, left, top },
    { input: half, left: left + split, top },
    { input: { create: { width: 3, height, channels: 3 as const, background: '#fff' } }, left: left + split - 1, top },
  ];
}

export async function renderCard(lang: Language, study?: Study) {
  const text = study ? [
    line('Hendrik Sommerhoff', body, 30, 134, 108),
    studyTitle(studyLabel(study.id)),
    line(studyVenue(study.id)[lang] + ' · ' + publications[study.id].year, mono, 24, 64, 544, teal),
  ] : [
    line('Hendrik', heading, 88, 60, 262),
    line('Sommerhoff', heading, 88, 60, 357),
    line(lang === 'en' ? 'Machine Learning' : 'Maschinelles Lernen', body, 40, 64, 465, teal),
    line('& Computer Vision', body, 40, 64, 512, teal),
  ];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <rect width="1200" height="630" fill="#f9faf7"/>${text.join('')}
  </svg>`;
  const logo = await sharp('public/mark.svg', { density: 288 }).resize(54).png().toBuffer();
  return sharp(Buffer.from(svg)).composite([
    { input: logo, left: 62, top: 71 },
    ...await figure(study?.id ?? 'home'),
  ]).png().toBuffer();
}
