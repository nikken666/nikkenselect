// Renders every finished video into out/. Usage: npm run render:all [-- --scale=2 for 4K]
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const extra = process.argv.slice(2);
const browser = existsSync('/opt/pw-browsers/chromium') ? ['--browser-executable=/opt/pw-browsers/chromium'] : [];

// [composition id, output file]. Add each new cut here.
const VIDEOS = [
  ['Hero', 'out/nikken-hero-60s-zh.mp4'],
  ['Hero-en', 'out/nikken-hero-60s-en.mp4'],
  ['Hero-ms', 'out/nikken-hero-60s-ms.mp4'],
];

for (const [id, file] of VIDEOS) {
  console.log(`Rendering ${id} → ${file}`);
  execFileSync('npx', ['remotion', 'render', 'src/index.ts', id, file, '--log=error', ...browser, ...extra], { stdio: 'inherit' });
}
