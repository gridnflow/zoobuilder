import { useEffect, useRef } from 'react';
import type { AnimalId } from '../game/assets';
import { animalImageUrl } from '../game/assets';

/**
 * 동물원 씬을 Kenney Tiny Town 타일(16px)로 그리는 픽셀아트 캔버스.
 * 태스크 완료 상태에 따라 건물/우리가 나타나고, 다음 태스크 위치엔 공사 표지판이 선다.
 */

const TILE = 16;
const COLS = 20;
const ROWS = 12;

const townTileUrl = (n: number) =>
  `${import.meta.env.BASE_URL}assets/town/tile_${String(n).padStart(4, '0')}.png`;

// 자주 쓰는 타일 인덱스 (kenney_tiny-town/Tilemap 12×11 시트 기준)
const T = {
  grass: 0,
  grassTuft: 1,
  grassFlower: 2,
  // 흙길 (3×3 블롭: 모서리/가장자리/중앙)
  dirtTL: 12, dirtT: 13, dirtTR: 14,
  dirtL: 24, dirtC: 25, dirtR: 26,
  dirtBL: 36, dirtB: 37, dirtBR: 38,
  dirtFill: [39, 40, 41, 42],
  // 나무/장식
  treeGreenTop: 4, treeGreenBottom: 16,
  treeOrangeTop: 3, treeOrangeBottom: 15,
  treeSmallGreen: 28, treeSmallOrange: 27,
  mushroom: 29,
  beehive: 94,
  sign: 83,
  well: 104,
  ladder: 103,
  stoneFloor: 109,
  // 울타리 — 레일이 타일 세로 중앙을 지남. 68=┌ 70=┐ 44=└ 46=┘
  fenceTL: 68, fenceTR: 70, fenceBL: 44, fenceBR: 46,
  fenceH: 81, fenceV: 58,
  // 정문 (석조)
  wallTop: [96, 97, 98],
  wallGrey: 76, wallGreyAlt: 77, wallArch: 78,
  // 집
  roofRedL: 64, roofRedM: 65, roofRedR: 66,
  roofSlateL: 48, roofSlateM: 49, roofSlateR: 50,
  wallBrick: 72, wallBrickAlt: 73,
  doorBrown: 85, doorRound: 86, doorGrey: 89, windowShut: 88,
};

type Op =
  | { kind: 'tile'; t: number; x: number; y: number; w?: number; h?: number }
  | { kind: 'animal'; id: AnimalId; x: number; y: number; size: number }
  | { kind: 'text'; s: string; x: number; y: number; size: number }
  | { kind: 'rect'; x: number; y: number; w: number; h: number; color: string };

interface Pen {
  c0: number; r0: number; c1: number; r1: number;
  animal: AnimalId;
}

const PENS: Record<string, Pen> = {
  lion_den: { c0: 1, r0: 1, c1: 4, r1: 4, animal: 'lion' },
  tiger_forest: { c0: 6, r0: 0, c1: 8, r1: 3, animal: 'tiger' },
  penguin_pool: { c0: 14, r0: 1, c1: 17, r1: 4, animal: 'penguin' },
  elephant_field: { c0: 1, r0: 6, c1: 4, r1: 9, animal: 'elephant' },
  // (카페는 정문 왼쪽 아래 (5,9)-(7,10)에 위치 — 코끼리 초원과 겹치지 않게 유지)
  jungle_gym: { c0: 15, r0: 5, c1: 18, r1: 7, animal: 'monkey' },
};

/** 공사 표지판이 서는 위치 (태스크별 앵커, 타일 좌표) */
const ANCHORS: Record<string, [number, number]> = {
  gate: [10.5, 10.5],
  ticket: [14, 10.5],
  lion_den: [3, 3],
  fountain: [10, 7],
  penguin_pool: [16, 3],
  cafe: [6.5, 10.4],
  jungle_gym: [17, 6.5],
  gift_shop: [17, 9.5],
  elephant_field: [3, 8],
  tiger_forest: [7.5, 2],
  ferris_wheel: [11, 1.6],
};

function buildScene(completed: string[], nextId: string | null): Op[] {
  const ops: Op[] = [];
  const tile = (t: number, x: number, y: number, w?: number, h?: number) =>
    ops.push({ kind: 'tile', t, x, y, w, h });
  const has = (id: string) => completed.includes(id);

  // ---- 잔디 바닥 (위치 기반 고정 변주로 리렌더에도 동일한 그림) ----
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const h = (r * 37 + c * 17) % 19;
      tile(h === 0 ? T.grassTuft : h === 1 ? T.grassFlower : T.grass, c, r);
    }
  }

  // ---- 흙길: 마스크 → 오토타일 ----
  const dirt = Array.from({ length: ROWS }, () => Array<boolean>(COLS).fill(false));
  const dirtRect = (c0: number, r0: number, c1: number, r1: number) => {
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) dirt[r][c] = true;
  };
  dirtRect(6, 5, 13, 8); // 중앙 광장
  dirtRect(9, 9, 11, 11); // 정문 진입로
  const isDirt = (r: number, c: number) =>
    r < 0 || r >= ROWS || c < 0 || c >= COLS ? true : dirt[r][c];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (!dirt[r][c]) continue;
      const up = !isDirt(r - 1, c), down = !isDirt(r + 1, c);
      const left = !isDirt(r, c - 1), right = !isDirt(r, c + 1);
      let t: number;
      if (up && left) t = T.dirtTL;
      else if (up && right) t = T.dirtTR;
      else if (down && left) t = T.dirtBL;
      else if (down && right) t = T.dirtBR;
      else if (up) t = T.dirtT;
      else if (down) t = T.dirtB;
      else if (left) t = T.dirtL;
      else if (right) t = T.dirtR;
      else t = T.dirtFill[(r * 7 + c * 3) % T.dirtFill.length];
      tile(t, c, r);
    }
  }

  // ---- 둘레 나무 장식 ----
  const bigTree = (c: number, r: number, orange = false) => {
    tile(orange ? T.treeOrangeTop : T.treeGreenTop, c, r);
    tile(orange ? T.treeOrangeBottom : T.treeGreenBottom, c, r + 1);
  };
  bigTree(0, 0); bigTree(0, 4, true); bigTree(19, 0, true);
  bigTree(19, 5); bigTree(13, 10); bigTree(0, 10);
  tile(T.treeSmallGreen, 19, 3); tile(T.treeSmallOrange, 12, 4);
  tile(T.treeSmallGreen, 4, 10);
  tile(T.mushroom, 5, 3); tile(T.mushroom, 18, 10);

  // ---- 동물 우리 ----
  for (const [id, pen] of Object.entries(PENS)) {
    if (!has(id)) continue;
    const { c0, r0, c1, r1 } = pen;
    tile(T.fenceTL, c0, r0);
    tile(T.fenceTR, c1, r0);
    tile(T.fenceBL, c0, r1);
    tile(T.fenceBR, c1, r1);
    for (let c = c0 + 1; c < c1; c++) {
      tile(T.fenceH, c, r0);
      tile(T.fenceH, c, r1);
    }
    for (let r = r0 + 1; r < r1; r++) {
      tile(T.fenceV, c0, r);
      tile(T.fenceV, c1, r);
    }
    // 우리별 소품
    if (id === 'tiger_forest') tile(T.treeSmallGreen, c0 + 1, r0 + 1);
    if (id === 'jungle_gym') { tile(T.ladder, c1 - 1, r0 + 1); tile(T.beehive, c0 + 1, r1 - 1); }
    if (id === 'penguin_pool') {
      // 돌 데크 + 물 — 팩에 물 타일이 없어 사각형으로 그림
      tile(T.stoneFloor, c0 + 1, r0 + 1, 2, 2);
      ops.push({ kind: 'rect', x: c0 + 1.2, y: r0 + 1.2, w: 1.6, h: 1.6, color: '#3d7fb8' });
      ops.push({ kind: 'rect', x: c0 + 1.3, y: r0 + 1.3, w: 1.4, h: 1.4, color: '#5db4e4' });
    }
    if (id === 'elephant_field') tile(T.treeSmallOrange, c1 - 1, r0 + 1);
    if (id === 'lion_den') tile(T.grassTuft, c0 + 1, r1 - 1);
    // 입주 동물 — 발이 아래쪽 레일 근처에 오도록
    const cx = (c0 + c1 + 1) / 2;
    ops.push({ kind: 'animal', id: pen.animal, x: cx, y: r1 + 0.7, size: 34 });
  }

  // ---- 건물 ----
  if (has('gate')) {
    tile(T.wallTop[0], 9, 9); tile(T.wallTop[1], 10, 9); tile(T.wallTop[2], 11, 9);
    tile(T.wallGrey, 9, 10); tile(T.wallArch, 10, 10); tile(T.wallGreyAlt, 11, 10);
  }
  if (has('ticket')) {
    tile(T.roofRedL, 13, 9); tile(T.roofRedR, 14, 9);
    tile(T.wallBrick, 13, 10); tile(T.doorBrown, 14, 10);
  }
  if (has('fountain')) tile(T.well, 9, 6, 2, 2);
  if (has('cafe')) {
    tile(T.roofSlateL, 5, 9); tile(T.roofSlateM, 6, 9); tile(T.roofSlateR, 7, 9);
    tile(T.wallGrey, 5, 10); tile(T.doorGrey, 6, 10); tile(T.windowShut, 7, 10);
  }
  if (has('gift_shop')) {
    tile(T.roofRedL, 16, 8); tile(T.roofRedR, 17, 8);
    tile(T.doorRound, 16, 9); tile(T.wallBrickAlt, 17, 9);
  }
  if (has('ferris_wheel')) ops.push({ kind: 'text', s: '🎡', x: 11, y: 1.6, size: 42 });

  // ---- 다음 태스크: 공사 표지판 ----
  if (nextId && ANCHORS[nextId]) {
    const [ax, ay] = ANCHORS[nextId];
    tile(T.sign, Math.floor(ax), Math.floor(ay));
    ops.push({ kind: 'text', s: '🚧', x: ax + 0.5, y: ay - 0.6, size: 13 });
  }

  return ops;
}

const imageCache = new Map<string, Promise<HTMLImageElement | null>>();
function loadImage(url: string): Promise<HTMLImageElement | null> {
  let p = imageCache.get(url);
  if (!p) {
    p = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });
    imageCache.set(url, p);
  }
  return p;
}

export function ParkCanvas({
  completedTasks,
  nextTaskId,
}: {
  completedTasks: string[];
  nextTaskId: string | null;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cancelled = false;
    const ops = buildScene(completedTasks, nextTaskId);
    const urlOf = (op: Op) =>
      op.kind === 'tile' ? townTileUrl(op.t) : op.kind === 'animal' ? animalImageUrl(op.id) : null;
    const urls = [...new Set(ops.map(urlOf).filter((u): u is string => u !== null))];

    Promise.all(urls.map(loadImage)).then((imgs) => {
      if (cancelled) return;
      const ctx = ref.current?.getContext('2d');
      if (!ctx) return;
      const cache = new Map(urls.map((u, i) => [u, imgs[i]]));
      ctx.clearRect(0, 0, COLS * TILE, ROWS * TILE);
      ctx.imageSmoothingEnabled = false;
      for (const op of ops) {
        if (op.kind === 'tile') {
          const img = cache.get(townTileUrl(op.t));
          if (img) ctx.drawImage(img, op.x * TILE, op.y * TILE, (op.w ?? 1) * TILE, (op.h ?? 1) * TILE);
        } else if (op.kind === 'animal') {
          const img = cache.get(animalImageUrl(op.id));
          if (!img) continue;
          // 3D 프리뷰는 부드럽게 축소해야 뭉개지지 않음
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(img, op.x * TILE - op.size / 2, op.y * TILE - op.size, op.size, op.size);
          ctx.imageSmoothingEnabled = false;
        } else if (op.kind === 'rect') {
          ctx.fillStyle = op.color;
          ctx.fillRect(op.x * TILE, op.y * TILE, op.w * TILE, op.h * TILE);
        } else {
          ctx.font = `${op.size}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(op.s, op.x * TILE, op.y * TILE);
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, [completedTasks, nextTaskId]);

  return <canvas ref={ref} className="park-canvas" width={COLS * TILE} height={ROWS * TILE} />;
}
