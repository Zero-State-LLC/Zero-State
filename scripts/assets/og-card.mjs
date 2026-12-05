#!/usr/bin/env node
// Zero State · render the social card (assets/og-image.png, 1200 × 630) from scripts/assets/og-card.html.
// Needs Playwright with a Chrome channel (not a site dependency):
//   npx -y playwright@1.49.1 --version   # once, to fetch the package
//   NODE_PATH=$(npm root -g) node scripts/assets/og-card.mjs   # or run from a folder where playwright is installed
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(path.join(root, 'scripts/assets/og-card.html')).href, { waitUntil: 'load' });
await page.waitForTimeout(800); // fonts and the field frame settle
await page.screenshot({ path: path.join(root, 'assets/og-image.png'), type: 'png' });
await browser.close();
console.log('wrote assets/og-image.png');
