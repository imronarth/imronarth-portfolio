// Prints cv/cv.html to public/Imron-Athoriq-Firjatulloh-CV.pdf with a headless Chromium browser.
// Usage: npm run cv   (set BROWSER=/path/to/chrome if Chrome or Edge is not found)
import { execFileSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(root, 'cv/cv.html');
const output = resolve(root, 'public/Imron-Athoriq-Firjatulloh-CV.pdf');

const candidates = [
  process.env.BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

const browser = candidates.find((path) => existsSync(path));
if (!browser) {
  console.error('No Chrome or Edge found. Set BROWSER to a Chromium-based browser.');
  process.exit(1);
}

execFileSync(browser, [
  '--headless=new',
  '--disable-gpu',
  '--no-pdf-header-footer',
  `--print-to-pdf=${output}`,
  pathToFileURL(source).href,
], { stdio: 'ignore' });

console.log(`CV written to ${output} (${Math.round(statSync(output).size / 1024)} KB)`);
