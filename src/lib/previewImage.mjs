// Draws the pictures that WhatsApp, Facebook and others show for a shared link.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import opentype from 'opentype.js';
import sharp from 'sharp';
import { SITE_AUTHOR, SITE_NAME } from './site.mjs';

const WIDTH = 1200;
const HEIGHT = 630;
const COVERS = { english: '#2e4756', spanish: '#8a3b3b', hebrew: '#4d5a3a' };
const CREAM = '#fff3e0';

function loadFont(name) {
  const file = readFileSync(join(process.cwd(), 'src/assets/og', name));
  return opentype.parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
}

const latin = loadFont('frank-ruhl-libre-latin.ttf');
const hebrew = loadFont('frank-ruhl-libre-hebrew.ttf');
const isHebrew = (text) => /[\u0590-\u05ff]/.test(text);

// Hebrew is drawn right to left; numbers and Latin words inside it keep their own direction.
export function visualOrder(text) {
  if (!isHebrew(text)) return text;
  const mirror = { '(': ')', ')': '(' };
  return (text.match(/[A-Za-z0-9]+(?:[.,:][0-9]+)*|[\s\S]/g) ?? [])
    .reverse()
    .map((part) => mirror[part] ?? part)
    .join('');
}

function runs(text) {
  return text.match(/[\u0590-\u05ff ]+|[^\u0590-\u05ff ]+| +/g) ?? [];
}

function measure(text, size) {
  return runs(text).reduce((sum, run) => sum + (isHebrew(run) ? hebrew : latin).getAdvanceWidth(run, size), 0);
}

function drawText(text, y, size, { x, align = 'center', fill = CREAM } = {}) {
  const visual = visualOrder(text);
  let left = align === 'center' ? WIDTH / 2 - measure(visual, size) / 2 : x;
  const paths = runs(visual).map((run) => {
    const font = isHebrew(run) ? hebrew : latin;
    const path = font.getPath(run, left, y, size).toPathData(1);
    left += font.getAdvanceWidth(run, size);
    return path;
  });
  return `<path d="${paths.join('')}" fill="${fill}"/>`;
}

export function wrapTitle(title, maxWidth = 1000) {
  for (const size of [104, 88, 74, 62]) {
    const lines = [''];
    for (const word of title.split(/\s+/)) {
      const candidate = `${lines.at(-1)} ${word}`.trim();
      if (measure(candidate, size) <= maxWidth) lines[lines.length - 1] = candidate;
      else lines.push(word);
    }
    if (lines.length <= 3 && lines.every((line) => measure(line, size) <= maxWidth)) return { size, lines };
  }
  return { size: 54, lines: [title] };
}

function toPng(body, background) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}"><rect width="100%" height="100%" fill="${background}"/>${body}</svg>`;
  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}

export function storyPreview({ title, language, label }) {
  const { size, lines } = wrapTitle(title);
  const lineHeight = size * 1.15;
  const first = 315 - ((lines.length - 1) * lineHeight) / 2 + size * 0.3;
  return toPng(
    [
      label ? drawText(label, 96, 32) : '',
      ...lines.map((line, index) => drawText(line, first + index * lineHeight, size)),
      drawText(SITE_AUTHOR, 520, 36),
      drawText(SITE_NAME, 572, 28)
    ].join(''),
    COVERS[language]
  );
}

export function shelfPreview(books) {
  const unit = 1040 / books.reduce((sum, book) => sum + 26 + book.minutes, 0);
  let x = 80;
  const spines = books.map((book, index) => {
    const width = (26 + book.minutes) * unit;
    const height = Math.min(270, 130 + book.title.length * 3.2);
    const spine = `<rect x="${x.toFixed(1)}" y="${(530 - height).toFixed(1)}" width="${(width - 2).toFixed(1)}" height="${height.toFixed(1)}" rx="3" fill="${COVERS[book.language]}" fill-opacity="${[1, 0.88, 0.94][index % 3]}"/>`;
    x += width;
    return spine;
  });
  return toPng(
    drawText(SITE_NAME, 150, 92, { x: 76, align: 'left', fill: '#32241b' }) +
      drawText(`Short stories by ${SITE_AUTHOR}`, 212, 38, { x: 80, align: 'left', fill: '#755c49' }) +
      spines.join('') +
      '<rect x="64" y="530" width="1072" height="16" fill="#b98b5e"/>',
    '#f7ead8'
  );
}
