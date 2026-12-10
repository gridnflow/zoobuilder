# 🦁 Animal Kingdom Zoo Builder

A casual match-3 puzzle game wrapped around a zoo-restoration story, in the vein of games like Gardenscapes or Loyal Kingdom: clear puzzle levels to earn stars, spend stars to rebuild your grandfather's rundown zoo one task at a time.

## Why this idea

This started as a straightforward exercise in the "match-3 + meta progression" genre that's proven itself commercially many times over — the goal was to build a clean, from-scratch implementation of that loop rather than invent a new genre: a match-3 engine with real game feel (chains, move-limited levels, star rating), paired with a separate meta-game (the zoo restoration) that gives the puzzle completions a visible payoff. The `legacy/v0-tycoon-src/` directory in the repo shows the project actually started as a tycoon-management prototype before pivoting to the match-3-plus-meta structure that shipped — the current design is a deliberate narrowing of scope toward a loop that's faster to build and easier to make satisfying.

The free Kenney asset packs (`kenney_cube-pets_1.0`, `kenney_tiny-town`) answered the "what does this actually look like" problem cheaply, letting the project stay focused on game logic rather than art production — a reasonable approach for a solo hobby/portfolio project.

## How it works

Built with React + TypeScript + Vite, with Zustand for state and Three.js (via `@react-three/fiber`/`drei`) for a 3D animal showcase layer alongside a 2D pixel-art zoo scene.

**Match-3 engine** (`src/game/match3/engine.ts`) is written as pure functions — board generation, swap, match detection, gravity/refill, and chain resolution are all side-effect-free, which makes the core game logic easy to test and reason about independently of rendering. `levels.ts` defines each level as a move limit plus a tile-collection goal and an attached story beat.

**Meta progression** (`src/game/meta/tasks.ts`) defines the zoo restoration as an ordered list of tasks, each costing stars and tied to a scene position and story text — ten stages total, each one revealing a new building/enclosure in the zoo scene on completion.

**State** (`src/game/store.ts`) is a single Zustand store handling screen transitions, active play state, star balance, and progress, persisted to `localStorage` so progress survives a reload.

**Rendering** is split two ways:
- `ZooScene.tsx` / `ParkCanvas.tsx` draw the main zoo hub as a 2D pixel-art scene using the Kenney Tiny Town 16px tileset, placing dirt paths, grass, trees, and buildings by tile index, with construction signage marking the next unlocked task.
- `AnimalShowcase.tsx` renders the Kenney Cube Pets models in 3D via `@react-three/fiber`.
- `Board.tsx` / `PlayScreen.tsx` render the 8×8 match-3 board itself and the level-play HUD (goal, moves remaining, result overlay).
- `SagaMap.tsx` is the level-select map showing locked/current/cleared levels.

## Game rules

- 8×8 board, 5 animal tile types. Swap adjacent tiles to make a match of 3+ (chains count); swaps that don't produce a match are rejected without costing a move.
- Each level's goal is collecting N of a target tile within a limited number of moves.
- Clearing a level with moves to spare awards 1-3 stars; cleared levels stay replayable.
- Stars are spent in order to complete zoo restoration tasks (10 stages total), each one adding a new building to the scene.

## Setup & run

```bash
npm install
npm run dev      # dev server
npm run build    # typecheck + production build
```

## Layout

```
src/
├── game/
│   ├── match3/
│   │   ├── engine.ts     # match-3 engine (pure functions: board gen/swap/match/gravity/chains)
│   │   └── levels.ts     # level definitions (move limit + tile goal + story)
│   ├── meta/
│   │   └── tasks.ts      # zoo restoration tasks (star cost + scene position + story)
│   └── store.ts          # Zustand: screen transitions / play state / stars / progress (localStorage persist)
└── components/
    ├── ZooScene.tsx      # main screen: zoo scene + next construction task
    ├── SagaMap.tsx       # level-select map (locked/current/cleared)
    ├── PlayScreen.tsx    # puzzle play (goal/move count/result overlay)
    └── Board.tsx         # 8×8 board (two-click swap)
```

`legacy/v0-tycoon-src/` holds the original tycoon-style prototype, kept for reference and excluded from the build.
