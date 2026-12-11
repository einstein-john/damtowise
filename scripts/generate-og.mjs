/**
 * Generates the static Open Graph images for the portfolio.
 *
 *   npm run og
 *
 * Produces 1200x630 PNGs under public/og/:
 *   - home.png         — the home page card
 *   - default.png      — FYI and any page without a dedicated image
 *   - <project>.png    — one card per case study
 *
 * old.png (the /old/ page's card) is the pre-redesign home card, kept as a
 * static file and not regenerated.
 *
 * These are design-once assets for the portfolio (the SEO plan treats article
 * and project OG images as a later, generated-per-entity step). Keeping the
 * generator in-repo means the images are reproducible rather than mystery
 * binaries in the repo.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCanvas, registerFont } from 'canvas';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ogDir = path.join(rootDir, 'public', 'og');

const WIDTH = 1200;
const HEIGHT = 630;

const COLORS = {
  background: '#0A0A0A',
  panel: '#111111',
  border: '#2a2a2a',
  orange: '#ff6600',
  orangeSoft: '#ff8833',
  white: '#ffffff',
  grey: '#999999',
  greyDark: '#666666',
};

/**
 * Mirrors data/projects.ts (this script runs in plain Node and cannot import
 * TypeScript). Keep the slugs in step: each route expects /og/<slug>.png.
 */
const PROJECT_CARDS = [
  {
    slug: 'fitlocka-backend',
    minutes: 8,
    headline: 'Fitlocka commerce API: keeping orders, stock and payments consistent',
    stack: 'TypeScript · Express · PostgreSQL · OpenTelemetry',
  },
  {
    slug: 'api-scanner',
    minutes: 5,
    headline: 'API Scanner: testing an API from its own OpenAPI spec',
    stack: 'TypeScript · Node.js · OpenAPI · Ajv',
  },
  {
    slug: 'compressor-service',
    minutes: 5,
    headline: 'Compression service: one endpoint, a strategy per file type',
    stack: 'TypeScript · Express · sharp · ffmpeg',
  },
];

const MONO = 'JetBrains Mono';
const SANS = 'Inter';

function loadFonts() {
  // node-canvas ships with a default sans/mono face; registering the real
  // families is optional — fall back gracefully so the script never hard-fails
  // on a machine without the TTFs installed.
  const faces = [
    { family: MONO, file: process.env.JETBRAINS_MONO_TTF },
    { family: SANS, file: process.env.INTER_TTF },
  ].filter((face) => face.file);

  for (const { family, file } of faces) {
    try {
      registerFont(file, { family });
    } catch {
      console.warn(`Could not register ${family} from ${file}; using fallback face.`);
    }
  }
}

function drawGlow(ctx, x, y, radius, intensity = 0.22) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, `rgba(255, 102, 0, ${intensity})`);
  gradient.addColorStop(0.55, `rgba(255, 102, 0, ${intensity * 0.35})`);
  gradient.addColorStop(1, 'rgba(255, 102, 0, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function drawRule(ctx) {
  ctx.fillStyle = COLORS.orange;
  ctx.fillRect(0, 0, WIDTH, 4);
}

/** Wraps text to a max width; returns the lines. */
function wrap(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * One layout for every card: eyebrow, a wrapped headline, a sub line and the
 * name in the footer. The headline shrinks until it fits in three lines.
 */
function renderCard({ eyebrow, headline, sub }) {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');
  const left = 80;
  const maxWidth = WIDTH - left * 2;

  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  drawGlow(ctx, WIDTH * 0.92, HEIGHT * 0.05, 420, 0.16);
  drawRule(ctx);
  ctx.textBaseline = 'alphabetic';

  ctx.font = `600 24px ${MONO}, monospace`;
  ctx.fillStyle = COLORS.orange;
  ctx.fillText(eyebrow, left, 120);

  let size = 64;
  let lines;
  do {
    ctx.font = `700 ${size}px ${SANS}, sans-serif`;
    lines = wrap(ctx, headline, maxWidth);
    size -= 4;
  } while (lines.length > 3 && size > 36);
  const lineHeight = Math.round((size + 4) * 1.15);
  ctx.fillStyle = COLORS.white;
  lines.forEach((line, index) => ctx.fillText(line, left, 200 + lineHeight * (index + 0.6)));

  ctx.font = `400 28px ${SANS}, sans-serif`;
  ctx.fillStyle = COLORS.grey;
  ctx.fillText(sub, left, 200 + lineHeight * (lines.length + 0.6) + 24);

  ctx.fillStyle = COLORS.border;
  ctx.fillRect(left, HEIGHT - 110, maxWidth, 1);
  ctx.font = `600 26px ${SANS}, sans-serif`;
  ctx.fillStyle = COLORS.white;
  ctx.fillText('Einstein John', left, HEIGHT - 58);
  ctx.font = `500 22px ${MONO}, monospace`;
  ctx.fillStyle = COLORS.greyDark;
  ctx.textAlign = 'right';
  ctx.fillText('damtowise.xyz', WIDTH - left, HEIGHT - 58);
  ctx.textAlign = 'left';

  return canvas;
}

async function writePng(canvas, name) {
  const buffer = canvas.toBuffer('image/png');
  const filePath = path.join(ogDir, name);
  await writeFile(filePath, buffer);
  const kb = (buffer.length / 1024).toFixed(1);
  console.log(`  ${name.padEnd(14)} ${WIDTH}x${HEIGHT}  ${kb.padStart(7)} KB`);
  if (buffer.length > 300 * 1024) {
    console.warn(`    warning: ${name} exceeds the 300 KB OG budget`);
  }
}

async function main() {
  loadFonts();
  await mkdir(ogDir, { recursive: true });

  console.log('generating OG images');
  await writePng(
    renderCard({
      eyebrow: 'BACKEND DEVELOPER · TYPESCRIPT · NODE.JS',
      headline: 'I build backend APIs that keep data consistent and failures visible.',
      sub: 'Case studies on data modeling, transactions and observability',
    }),
    'home.png',
  );
  await writePng(
    renderCard({
      eyebrow: 'FYI',
      headline: 'Notes from reviewing my own backend code',
      sub: 'Data modeling, transactions, API design, observability',
    }),
    'default.png',
  );
  for (const card of PROJECT_CARDS) {
    await writePng(
      renderCard({
        eyebrow: `CASE STUDY · ${card.minutes} MIN READ`,
        headline: card.headline,
        sub: card.stack,
      }),
      `${card.slug}.png`,
    );
  }
  console.log(`written to ${path.relative(rootDir, ogDir)}/`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
