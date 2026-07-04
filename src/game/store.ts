import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Board, TileKind } from './match3/engine';
import { createBoard, trySwapSteps } from './match3/engine';
import { LEVELS, starsForWin } from './match3/levels';
import { TASKS } from './meta/tasks';

export type Screen = 'zoo' | 'map' | 'play';

export interface PlayState {
  levelId: number;
  board: Board;
  movesLeft: number;
  collected: Partial<Record<TileKind, number>>;
  status: 'playing' | 'won' | 'lost';
  starsEarned: number;
  /** 연쇄 애니메이션 재생 중 (입력 잠금) */
  animating: boolean;
  /** 지금 팡 터지는 중인 셀 (Board가 tile-pop 클래스로 표시) */
  matchedMask: boolean[][] | null;
}

/** 연쇄 애니메이션 타이밍 (ms) — Board.css의 tile-pop/tile-drop 지속시간과 맞춤 */
const POP_MS = 230;
const DROP_MS = 210;

export interface GameState {
  screen: Screen;
  /** 보유한 별 (레벨 클리어로 획득, 건설에 소모) */
  stars: number;
  /** 도전 가능한 최고 레벨 id */
  unlockedLevel: number;
  completedTasks: string[];
  play: PlayState | null;

  setScreen: (screen: Screen) => void;
  startLevel: (levelId: number) => void;
  swapTiles: (r1: number, c1: number, r2: number, c2: number) => void;
  exitLevel: () => void;
  buildNextTask: () => void;
  reset: () => void;
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      screen: 'zoo',
      stars: 0,
      unlockedLevel: 1,
      completedTasks: [],
      play: null,

      setScreen: (screen) => set({ screen }),

      startLevel: (levelId) => {
        const def = LEVELS.find((l) => l.id === levelId);
        if (!def || levelId > get().unlockedLevel) return;
        set({
          screen: 'play',
          play: {
            levelId,
            board: createBoard(),
            movesLeft: def.moves,
            collected: {},
            status: 'playing',
            starsEarned: 0,
            animating: false,
            matchedMask: null,
          },
        });
      },

      swapTiles: (r1, c1, r2, c2) => {
        const { play } = get();
        if (!play || play.status !== 'playing' || play.animating) return;
        const result = trySwapSteps(play.board, r1, c1, r2, c2);
        if (!result) return; // 매치가 생기지 않는 스왑은 무효

        // 도중에 레벨을 나가거나 재시작하면 남은 타임아웃을 무효화
        const levelId = play.levelId;
        const alive = () => {
          const p = get().play;
          return p && p.levelId === levelId && p.animating ? p : null;
        };

        // 1) 스왑된 보드를 먼저 보여주고 입력 잠금
        set({ play: { ...play, board: result.swapped, animating: true } });

        // 2) 연쇄 단계를 순서대로 재생: 팡(pop) → 낙하(drop)
        let delay = 120;
        for (const step of result.steps) {
          setTimeout(() => {
            const p = alive();
            if (p) set({ play: { ...p, matchedMask: step.matched } });
          }, delay);
          delay += POP_MS;
          setTimeout(() => {
            const p = alive();
            if (p) set({ play: { ...p, board: step.boardAfter, matchedMask: null } });
          }, delay);
          delay += DROP_MS;
        }

        // 3) 재생이 끝나면 수집/이동/승패 정산
        setTimeout(() => {
          const p = alive();
          if (!p) return;
          const collected = { ...p.collected };
          for (const step of result.steps) {
            for (const [kind, count] of Object.entries(step.cleared)) {
              collected[kind as TileKind] = (collected[kind as TileKind] ?? 0) + count;
            }
          }
          const movesLeft = p.movesLeft - 1;
          const level = LEVELS.find((l) => l.id === p.levelId)!;
          const won = level.goals.every((g) => (collected[g.kind] ?? 0) >= g.count);

          let status: PlayState['status'] = 'playing';
          let starsEarned = 0;
          if (won) {
            status = 'won';
            starsEarned = starsForWin(movesLeft);
          } else if (movesLeft <= 0) {
            status = 'lost';
          }

          const { stars, unlockedLevel } = get();
          set({
            play: {
              ...p,
              collected,
              movesLeft,
              status,
              starsEarned,
              animating: false,
              matchedMask: null,
            },
            ...(won && {
              stars: stars + starsEarned,
              unlockedLevel: Math.max(unlockedLevel, Math.min(p.levelId + 1, LEVELS.length)),
            }),
          });
        }, delay);
      },

      exitLevel: () => set({ play: null, screen: 'map' }),

      buildNextTask: () => {
        const { stars, completedTasks } = get();
        const next = TASKS.find((t) => !completedTasks.includes(t.id));
        if (!next || stars < next.starCost) return;
        set({
          stars: stars - next.starCost,
          completedTasks: [...completedTasks, next.id],
        });
      },

      reset: () =>
        set({
          screen: 'zoo',
          stars: 0,
          unlockedLevel: 1,
          completedTasks: [],
          play: null,
        }),
    }),
    {
      name: 'zoobuilder-save',
      version: 2,
      partialize: (s) => ({
        stars: s.stars,
        unlockedLevel: s.unlockedLevel,
        completedTasks: s.completedTasks,
      }),
      // v1→v2: 에셋 팩에 얼룩말이 없어 코끼리 초원으로 교체됨
      migrate: (persisted: any, version) => {
        if (version < 2 && Array.isArray(persisted?.completedTasks)) {
          persisted.completedTasks = persisted.completedTasks.map((id: string) =>
            id === 'zebra_field' ? 'elephant_field' : id,
          );
        }
        return persisted;
      },
    },
  ),
);
