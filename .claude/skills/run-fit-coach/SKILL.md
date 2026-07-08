---
name: run-fit-coach
description: Build, run, and drive the Fit Coach Expo app (web target). Use when asked to start fit-coach, run its dev server, take a screenshot of a screen, or click/verify something in the running app.
---

Fit Coach is an Expo (React Native + NativeWind) app with no native build
step for local verification — it's driven headless via its web target
(`expo start --web`, backed by `react-native-web`) using the Playwright
driver at `.claude/skills/run-fit-coach/driver.mjs`.

All paths below are relative to the repo root (`D:\Documents\bruno\dev\fit-coach`).

## Prerequisites

None beyond Node + npm already being on PATH. No system packages were
needed to launch or drive this app in this container (no Electron/GUI
toolkit involved — it's a browser target).

## Setup

```bash
npm install
npx playwright install chromium   # only needed once; already a devDependency
```

`playwright` is a devDependency (added specifically to drive this app —
see `package.json`). No `.env` file is required to run the app today:
nothing currently imports `src/lib/supabase.ts` at module load time, so
the "missing `EXPO_PUBLIC_SUPABASE_URL`" throw in that file never fires.
If a future change wires a screen to Supabase, copy `.env.example` to
`.env` and fill in real values before driving the app.

## Build

No separate build step for local verification — `expo start --web` (see
Run below) compiles on the fly via Metro. (`expo export` exists for a
static production bundle but isn't part of this flow.)

## Run (agent path)

1. Start the dev server in the background and wait for it to actually serve:

```bash
npm run web > /tmp/fit-coach-web.log 2>&1 &
timeout 60 bash -c 'until curl -sf http://localhost:8081 >/dev/null; do sleep 1; done'
```

2. Drive it by piping commands into the driver:

```bash
node .claude/skills/run-fit-coach/driver.mjs <<'EOF'
viewport 420 900
nav http://localhost:8081
wait-for text=Ejercicio 1 de 5
screenshot entrenamiento-inicial
tab Objetivos
wait-for text=Elegí tu objetivo
screenshot objetivos-inicial
quit
EOF
```

Screenshots land in `.claude/skills/run-fit-coach/screenshots/<name>.png`
(gitignored — regenerate them, don't commit them).

3. Stop the server when done — **`kill $!`/a saved `$!` PID does not
   work** (see Gotchas), use the port instead:

```bash
netstat -ano | grep ':8081' | grep LISTENING   # note the PID in the last column
taskkill //PID <pid> //F
```

Do this before relaunching or the next run hits `EADDRINUSE` on port 8081.

Driver commands:

| command | what it does |
|---|---|
| `viewport <w> <h>` | set the page viewport (call before `nav`; app is phone-shaped, e.g. `420 900`) |
| `nav <url>` | navigate to a URL |
| `reload` | full page reload (useful for checking AsyncStorage persistence) |
| `tab <name>` | click a bottom tab by accessible name, e.g. `tab Objetivos` (regex match) |
| `wait-for text=<text>` | wait for exact visible text to appear |
| `wait-for <css selector>` | wait for a CSS selector to appear |
| `click text=<text>` | click the first element with that exact text |
| `click <css selector>` | click a CSS selector |
| `clickn <0-based-index> <target>` | click the Nth *actually clickable* match for a repeated target (e.g. several identical "+" stepper buttons) — see Gotchas below for why this exists |
| `fill <selector> <value>` | fill an input through React's controlled-input pipeline |
| `press <key>` | press a keyboard key, e.g. `Enter` |
| `wait <ms>` | fixed wait — last resort, prefer `wait-for` |
| `scroll <dy>` | scroll the page by `dy` px (mouse wheel at last clicked/default position) |
| `screenshot [name]` | save PNG to `screenshots/<name>.png` (auto-named if omitted) |
| `console-errors` | print collected `console.error`/`pageerror` messages so far |
| `quit` | close the browser and exit |

## Run (human path)

`npm run web` opens the Metro dev server and (usually) launches a browser
tab at `http://localhost:8081` automatically. Ctrl-C to stop.

## Test

No test runner is configured (`package.json` has no `test` script). The
closest thing to a test gate is the TypeScript compiler:

```bash
npx tsc --noEmit
```

Expect no output / exit code 0. Run this after any change under `src/`.

---

## Gotchas

- **`npm run web & echo $!` does not give you a killable PID on this
  Windows/git-bash setup.** `npm` re-execs through at least one wrapper
  process, so `$!` points at a process that's already gone by the time
  Metro is actually serving — `kill $(cat pid-file)` silently kills the
  wrong (already-dead) process and the real server keeps running on
  :8081. Stop it by finding the PID actually bound to the port
  (`netstat -ano | grep ':8081' | grep LISTENING`) and `taskkill //PID
  <pid> //F` instead — verified working, `kill $!` was not.
- **The Playwright driver must collect all stdin lines before executing
  any of them**, not process them one `line` event at a time with
  `pause()`/`resume()`. With a piped heredoc, Node's `readline` delivers
  every `line` event before the first async handler resolves, so
  pause/resume can't serialize execution — commands appear to silently
  no-op (only the last one's output shows). `driver.mjs` reads all lines
  on `close`, then runs them in a sequential `for` loop.
- **`getByText('Entrenamiento', { exact: true })` matches two elements**:
  the screen's `<h1>` header and the bottom-tab label share the same
  text. Use `getByRole('tab', { name: /Entrenamiento/ })` for the tab
  (this is what the driver's `tab` command does) and `wait-for text=…`
  against something more specific (like the "Ejercicio 1 de 5" line) to
  confirm the screen itself loaded.
- **React Navigation keeps every visited tab screen mounted in the DOM**,
  not just the active one — it doesn't unmount on blur by default. A
  plain `text=` locator searches the *whole* DOM, so once you've visited
  e.g. Entrenamiento (which has several "+"/"-" stepper buttons) and then
  switch to another tab that also has "+" buttons (like the meal-macro
  steppers on Nutrición), `click text=+` can silently resolve to a
  stepper on the hidden background tab instead of the one you're looking
  at — Playwright reports this as `<element> from <div>… subtree
  intercepts pointer events` and retries for the full 30s timeout, since
  the background tab's button is real and "visible" (nonzero size, not
  `display:none`) but occluded by the active tab's content painted over
  it at that pixel. Use `clickn <index> <target>` instead of a plain
  `text=` click whenever the target text is likely to repeat across
  screens (steppers, generic buttons) — it filters candidates down to
  the ones that are actually clickable (via a `{ trial: true }` probe)
  before indexing, so it only sees the currently active tab's matches.
- **`console-errors` will always show `NotAllowedError: Wake Lock
  permission request denied`** once you complete a set on the
  Entrenamiento screen. That's `expo-keep-awake`'s web implementation
  hitting the browser's Wake Lock API, which headless Chromium (no real
  user gesture/focus) denies — not an app bug. Ignore that one specific
  error; treat any other console error as real.
- **A full `reload` resets the bottom-tab navigation to Entrenamiento**
  (React Navigation state isn't persisted across a hard reload), even
  though app state stored in AsyncStorage (e.g. the selected objetivo)
  does survive. If you're checking persistence after `reload`, wait for
  something on the Entrenamiento screen first, then `tab` back to where
  you want to look.

## Troubleshooting

- **`curl: (7) Failed to connect to localhost port 8081`** after
  starting `npm run web`: the dev server takes a few seconds to bind —
  the `timeout 60 bash -c 'until curl -sf ...'` loop in Run above handles
  this; don't reduce it much below that on a cold start.
- **Driver hangs with no output**: you're piping commands in without
  closing stdin (e.g. an interactive shell instead of a heredoc/`<<'EOF'`
  block) — the driver only starts executing once it sees stdin `close`.
