import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../game/store';
import type { Board as BoardType } from '../game/match3/engine';
import { TILE_LABEL, COLS } from '../game/match3/engine';
import { animalImageUrl } from '../game/assets';

/** 매치3 보드 — 타일 클릭 → 인접 타일 클릭으로 스왑. 연쇄는 팡/낙하 애니메이션으로 재생 */
export function Board() {
  const play = useGameStore((s) => s.play);
  const swapTiles = useGameStore((s) => s.swapTiles);
  const [selected, setSelected] = useState<[number, number] | null>(null);
  // 직전 보드와 비교해 바뀐 칸에만 낙하 애니메이션을 준다 (첫 렌더는 전체 낙하 연출)
  const prevBoard = useRef<BoardType | null>(null);

  useEffect(() => {
    prevBoard.current = play?.board ?? null;
  });

  if (!play) return null;

  const handleClick = (r: number, c: number) => {
    if (play.status !== 'playing' || play.animating) return;
    if (!selected) {
      setSelected([r, c]);
      return;
    }
    const [sr, sc] = selected;
    if (sr === r && sc === c) {
      setSelected(null);
      return;
    }
    if (Math.abs(sr - r) + Math.abs(sc - c) === 1) {
      swapTiles(sr, sc, r, c);
      setSelected(null);
    } else {
      setSelected([r, c]);
    }
  };

  return (
    <div className="board" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}>
      {play.board.map((row, r) =>
        row.map((kind, c) => {
          const popping = play.matchedMask?.[r]?.[c] ?? false;
          const dropped = !popping && prevBoard.current?.[r]?.[c] !== kind;
          const classes = ['tile'];
          if (selected?.[0] === r && selected?.[1] === c) classes.push('tile-selected');
          if (popping) classes.push('tile-pop');
          if (dropped) classes.push('tile-drop');
          return (
            <button
              // kind를 key에 포함해 타일이 바뀔 때마다 낙하 애니메이션이 재시작되게 함
              key={`${r}-${c}-${kind}`}
              data-kind={kind}
              data-pos={`${r},${c}`}
              className={classes.join(' ')}
              onClick={() => handleClick(r, c)}
            >
              <img
                className="tile-img"
                src={animalImageUrl(kind)}
                alt={TILE_LABEL[kind]}
                draggable={false}
              />
            </button>
          );
        }),
      )}
    </div>
  );
}
