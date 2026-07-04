/**
 * 매치3 퍼즐 엔진 — 순수 함수만 존재하며 UI/상태에 독립적.
 * 보드 생성 → 스왑 → 매치 판정 → 중력/리필 → 연쇄(cascade) 해소.
 */

export const TILE_KINDS = ['lion', 'tiger', 'penguin', 'elephant', 'monkey'] as const;
export type TileKind = (typeof TILE_KINDS)[number];

export const TILE_LABEL: Record<TileKind, string> = {
  lion: '사자',
  tiger: '호랑이',
  penguin: '펭귄',
  elephant: '코끼리',
  monkey: '원숭이',
};

export const ROWS = 8;
export const COLS = 8;

export type Board = TileKind[][];

function randKind(exclude: TileKind[] = []): TileKind {
  const pool = TILE_KINDS.filter((k) => !exclude.includes(k));
  return pool[Math.floor(Math.random() * pool.length)];
}

/** 시작부터 3연속 매치가 없는 보드 생성 */
export function createBoard(): Board {
  const board: TileKind[][] = [];
  for (let r = 0; r < ROWS; r++) {
    const row: TileKind[] = [];
    for (let c = 0; c < COLS; c++) {
      const exclude: TileKind[] = [];
      if (c >= 2 && row[c - 1] === row[c - 2]) exclude.push(row[c - 1]);
      if (r >= 2 && board[r - 1][c] === board[r - 2][c]) exclude.push(board[r - 1][c]);
      row.push(randKind(exclude));
    }
    board.push(row);
  }
  return board;
}

/** 가로/세로 3개 이상 연속 매치 위치를 boolean 그리드로 반환 */
export function findMatches(board: Board): boolean[][] {
  const matched = Array.from({ length: ROWS }, () => Array<boolean>(COLS).fill(false));
  for (let r = 0; r < ROWS; r++) {
    let run = 1;
    for (let c = 1; c <= COLS; c++) {
      if (c < COLS && board[r][c] === board[r][c - 1]) {
        run++;
      } else {
        if (run >= 3) for (let k = c - run; k < c; k++) matched[r][k] = true;
        run = 1;
      }
    }
  }
  for (let c = 0; c < COLS; c++) {
    let run = 1;
    for (let r = 1; r <= ROWS; r++) {
      if (r < ROWS && board[r][c] === board[r - 1][c]) {
        run++;
      } else {
        if (run >= 3) for (let k = r - run; k < r; k++) matched[k][c] = true;
        run = 1;
      }
    }
  }
  return matched;
}

export function hasMatches(matched: boolean[][]): boolean {
  return matched.some((row) => row.some(Boolean));
}

/** 연쇄(cascade) 한 단계 — UI가 순서대로 재생할 수 있는 스냅샷 */
export interface CascadeStep {
  /** 이번 단계에서 터지는 셀 (팡 애니메이션 대상) */
  matched: boolean[][];
  /** 제거 + 중력 + 리필이 끝난 보드 */
  boardAfter: Board;
  /** 이번 단계에서 수집된 타일 */
  cleared: Partial<Record<TileKind, number>>;
}

/** 매치된 셀 제거 → 중력 → 리필을 한 번만 수행 */
function clearOnce(
  board: Board,
  matched: boolean[][],
): { board: Board; cleared: Partial<Record<TileKind, number>> } {
  const b = board.map((row) => [...row]);
  const cleared: Partial<Record<TileKind, number>> = {};
  for (let c = 0; c < COLS; c++) {
    const kept: TileKind[] = [];
    for (let r = ROWS - 1; r >= 0; r--) {
      if (matched[r][c]) {
        cleared[b[r][c]] = (cleared[b[r][c]] ?? 0) + 1;
      } else {
        kept.push(b[r][c]);
      }
    }
    for (let r = ROWS - 1; r >= 0; r--) {
      b[r][c] = kept[ROWS - 1 - r] ?? randKind();
    }
  }
  return { board: b, cleared };
}

/** 연쇄가 끝날 때까지 단계별 스냅샷을 생성 */
export function resolveSteps(board: Board): CascadeStep[] {
  const steps: CascadeStep[] = [];
  let b = board;
  for (;;) {
    const matched = findMatches(b);
    if (!hasMatches(matched)) break;
    const { board: boardAfter, cleared } = clearOnce(b, matched);
    steps.push({ matched, boardAfter, cleared });
    b = boardAfter;
  }
  return steps;
}

/**
 * 인접한 두 타일 스왑 시도.
 * 인접하지 않거나 매치가 생기지 않으면 null (스왑 불가).
 * 성공 시 스왑 직후 보드와 연쇄 단계들을 반환.
 */
export function trySwapSteps(
  board: Board,
  r1: number,
  c1: number,
  r2: number,
  c2: number,
): { swapped: Board; steps: CascadeStep[] } | null {
  if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return null;
  const b = board.map((row) => [...row]);
  [b[r1][c1], b[r2][c2]] = [b[r2][c2], b[r1][c1]];
  if (!hasMatches(findMatches(b))) return null;
  return { swapped: b, steps: resolveSteps(b) };
}
