import { useGameStore } from '../game/store';
import { LEVELS } from '../game/match3/levels';
import { TILE_LABEL } from '../game/match3/engine';
import { animalImageUrl } from '../game/assets';

/** 사가 맵 — 레벨 노드 목록 (클리어 ✓ / 현재 ▶ / 잠김 🔒) */
export function SagaMap() {
  const unlockedLevel = useGameStore((s) => s.unlockedLevel);
  const startLevel = useGameStore((s) => s.startLevel);
  const setScreen = useGameStore((s) => s.setScreen);

  return (
    <section className="saga-map">
      <div className="saga-header">
        <button className="btn btn-ghost" onClick={() => setScreen('zoo')}>
          ← 동물원
        </button>
        <h2>🗺️ 퍼즐 여정</h2>
      </div>
      <ol className="level-list">
        {LEVELS.map((level) => {
          const done = level.id < unlockedLevel;
          const current = level.id === unlockedLevel;
          const locked = level.id > unlockedLevel;
          return (
            <li key={level.id}>
              <button
                className={`level-node ${done ? 'level-done' : ''} ${current ? 'level-current' : ''}`}
                disabled={locked}
                onClick={() => startLevel(level.id)}
              >
                <span className="level-num">
                  {locked ? '🔒' : done ? '✅' : '▶'} 레벨 {level.id}
                </span>
                <span className="level-goals">
                  {level.goals.map((g) => (
                    <span key={g.kind} className="level-goal">
                      <img
                        className="goal-img"
                        src={animalImageUrl(g.kind)}
                        alt={TILE_LABEL[g.kind]}
                      />
                      ×{g.count}
                    </span>
                  ))}
                </span>
                <span className="level-story">{level.story}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
