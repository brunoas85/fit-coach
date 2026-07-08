#!/usr/bin/env node
// Minimal chromium-cli-style REPL for driving the Fit Coach Expo web app
// with Playwright. Reads one command per line from stdin (pipe a heredoc),
// executes them against a single persistent page, and prints results.
//
// Commands:
//   nav <url>                    goto a URL
//   viewport <w> <h>             set viewport size (call before nav)
//   tab <name>                   click a bottom-tab by accessible name
//                                 (regex match, e.g. `tab Entrenamiento`)
//   wait-for text=<text>         wait for text to appear (visible)
//   wait-for <css selector>      wait for a CSS selector to appear
//   click text=<text>            click first element with exact text
//   click <css selector>         click a CSS selector
//   fill <css selector> <value>  fill an input (goes through React's
//                                 onChange, unlike a raw DOM .value= hack)
//   press <key>                  press a keyboard key (e.g. Enter)
//   wait <ms>                    fixed wait — last resort, prefer wait-for
//   screenshot [name]            save PNG to ./screenshots/<name|auto>.png
//   reload                       full page reload
//   console-errors               print collected console/page errors
//   quit                         close the browser and exit
//
// Usage:
//   node .claude/skills/run-fit-coach/driver.mjs <<'EOF'
//   viewport 420 900
//   nav http://localhost:8081
//   wait-for text=Ejercicio 1 de 5
//   screenshot entrenamiento-inicial
//   tab Objetivos
//   wait-for text=Elegí tu objetivo
//   screenshot objetivos
//   quit
//   EOF

import { chromium } from 'playwright';
import { createInterface } from 'node:readline';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILL_DIR = dirname(fileURLToPath(import.meta.url));
const SCREENSHOT_DIR = join(SKILL_DIR, 'screenshots');

let browser;
let page;
const consoleErrors = [];
let screenshotCounter = 0;

async function ensurePage() {
  if (page) return page;
  browser = await chromium.launch();
  page = await browser.newPage({ viewport: { width: 420, height: 900 } });
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => consoleErrors.push(String(err)));
  return page;
}

function parseTarget(arg) {
  if (arg.startsWith('text=')) {
    return { locator: (p) => p.getByText(arg.slice('text='.length), { exact: true }) };
  }
  return { locator: (p) => p.locator(arg) };
}

async function run(line) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) return;

  const [cmd, ...rest] = trimmed.split(' ');
  const arg = rest.join(' ');

  switch (cmd) {
    case 'viewport': {
      const [w, h] = rest.map(Number);
      const p = await ensurePage();
      await p.setViewportSize({ width: w, height: h });
      console.log(`[viewport] ${w}x${h}`);
      break;
    }
    case 'nav': {
      const p = await ensurePage();
      await p.goto(arg, { waitUntil: 'load' });
      console.log(`[nav] ${arg}`);
      break;
    }
    case 'reload': {
      const p = await ensurePage();
      await p.reload({ waitUntil: 'load' });
      console.log('[reload] done');
      break;
    }
    case 'tab': {
      const p = await ensurePage();
      await p.getByRole('tab', { name: new RegExp(arg) }).click();
      console.log(`[tab] ${arg}`);
      break;
    }
    case 'scroll': {
      const p = await ensurePage();
      await p.mouse.wheel(0, Number(arg));
      console.log(`[scroll] ${arg}`);
      break;
    }
    case 'wait-for': {
      const p = await ensurePage();
      const { locator } = parseTarget(arg);
      await locator(p).first().waitFor({ state: 'visible', timeout: 30000 });
      console.log(`[wait-for] ${arg}`);
      break;
    }
    case 'click': {
      const p = await ensurePage();
      const { locator } = parseTarget(arg);
      await locator(p).first().click();
      console.log(`[click] ${arg}`);
      break;
    }
    case 'clickn': {
      // clickn <0-based-index> <target> — for disambiguating repeated targets
      // (e.g. several identical "+" stepper buttons on the same visible
      // screen). Filters to matches that are actually clickable (not
      // occluded) before indexing, because React Navigation keeps inactive
      // tab screens mounted, so a plain text match can silently resolve to
      // an element on a hidden background tab with the same text (e.g. a
      // different screen's own "+" stepper) instead of the visible one.
      const [indexStr, ...targetParts] = rest;
      const target = targetParts.join(' ');
      const p = await ensurePage();
      const { locator } = parseTarget(target);
      const all = await locator(p).all();
      const actionable = [];
      for (const candidate of all) {
        try {
          await candidate.click({ trial: true, timeout: 500 });
          actionable.push(candidate);
        } catch {
          // not currently clickable (hidden/occluded) — skip it
        }
      }
      if (actionable.length === 0) {
        throw new Error(`no actionable match for target: ${target}`);
      }
      await actionable[Number(indexStr)].click();
      console.log(`[clickn] ${indexStr} ${target} (${actionable.length} actionable of ${all.length} total matches)`);
      break;
    }
    case 'fill': {
      const p = await ensurePage();
      const [selector, ...valueParts] = rest;
      await p.locator(selector).fill(valueParts.join(' '));
      console.log(`[fill] ${selector}`);
      break;
    }
    case 'press': {
      const p = await ensurePage();
      await p.keyboard.press(arg);
      console.log(`[press] ${arg}`);
      break;
    }
    case 'wait': {
      const p = await ensurePage();
      await p.waitForTimeout(Number(arg));
      console.log(`[wait] ${arg}ms`);
      break;
    }
    case 'screenshot': {
      const p = await ensurePage();
      mkdirSync(SCREENSHOT_DIR, { recursive: true });
      const name = arg || `shot-${++screenshotCounter}`;
      const path = join(SCREENSHOT_DIR, `${name}.png`);
      await p.screenshot({ path });
      console.log(`[screenshot] ${path}`);
      break;
    }
    case 'console-errors': {
      console.log(`[console-errors] ${JSON.stringify(consoleErrors)}`);
      break;
    }
    case 'quit': {
      if (browser) await browser.close();
      process.exit(0);
      break; // unreachable, keeps eslint-style tools happy
    }
    default:
      console.error(`[error] unknown command: ${cmd}`);
  }
}

// Piped stdin (heredoc) delivers all lines before any async handler
// resolves, so `line` events can't be paused/resumed mid-stream to
// serialize execution — collect everything first, then run in order.
const lines = [];
const rl = createInterface({ input: process.stdin, terminal: false });
rl.on('line', (line) => lines.push(line));
rl.on('close', async () => {
  for (const line of lines) {
    try {
      await run(line);
    } catch (err) {
      console.error(`[error] ${line} -> ${err.message}`);
    }
  }
  if (browser) await browser.close();
});
