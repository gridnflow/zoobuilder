---
name: verify
description: Build, launch, and drive zoobuilder (Vite + React match-3 zoo game) headless to verify changes at the browser surface.
---

# Verifying zoobuilder

## Build / launch
- `npm run build` — tsc --noEmit + vite build (type gate).
- Dev server: `npx vite --port 5199 --strictPort` (background), app at `http://localhost:5199`.

## Drive (headless browser)
- Playwright: install `playwright@1.60` in the scratchpad (matches the cached Chromium rev 1223 in `~/Library/Caches/ms-playwright`; newer playwright versions want browsers that aren't downloaded).
- WebGL renders fine headless, but reading the R3F canvas back via 2d `drawImage` returns blank (preserveDrawingBuffer=false) — use `page.screenshot()` to judge 3D output, not pixel readback.

## Useful hooks in the app
- Save state: localStorage key `zoobuilder-save` (zustand persist, version 2, shape `{state:{stars,unlockedLevel,completedTasks},version}`). Seed it before `page.goto` to jump to any progression state.
- Board tiles expose `data-kind` and `data-pos="r,c"`; compute a valid match-3 swap in-page by brute-forcing adjacent swaps over the 8x8 grid, then click the two tiles. Moves counter: `[data-testid="moves"]`.
- Screens: zoo (default) → "퍼즐로 별 모으기" → saga map → click `.level-node` → board.
- First board render plays the tile-drop animation on every tile (all tiles look dimmed mid-animation) — wait ~1.5s before judging a board screenshot.
