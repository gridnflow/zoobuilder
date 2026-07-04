import { useGameStore } from '../game/store';
import { LEVELS } from '../game/match3/levels';
import { TILE_LABEL } from '../game/match3/engine';
import { animalImageUrl } from '../game/assets';
import { Board } from './Board';

export function PlayScreen() {
  const play = useGameStore((s) => s.play);
  const startLevel = useGameStore((s) => s.startLevel);
  const exitLevel = useGameStore((s) => s.exitLevel);

  if (!play) return null;
  const level = LEVELS.find((l) => l.id === play.levelId)!;
  const hasNext = play.levelId < LEVELS.length;

  return (
    <section className="play-screen">
      <div className="play-header">
        <button className="btn btn-ghost" onClick={exitLevel}>
          ← 나가기
        </button>
        <span className="play-title">레벨 {level.id}</span>
        <span className="moves" data-testid="moves">
          🎯 남은 이동 {play.movesLeft}
        </span>
      </div>

      <div className="goals">
        {level.goals.map((g) => {
          const got = Math.min(play.collected[g.kind] ?? 0, g.count);
          return (
            <span key={g.kind} className={`goal ${got >= g.count ? 'goal-done' : ''}`}>
              <img className="goal-img" src={animalImageUrl(g.kind)} alt={TILE_LABEL[g.kind]} />
              {got}/{g.count}
            </span>
          );
        })}
      </div>

      <Board />
      <p className="story-line">{level.story}</p>

      {play.status !== 'playing' && (
        <div className="overlay">
          <div className="overlay-card">
            {play.status === 'won' ? (
              <>
                <h2>🎉 레벨 클리어!</h2>
                <p className="stars-earned">{'⭐'.repeat(play.starsEarned)}</p>
                <div className="overlay-actions">
                  <button className="btn btn-ghost" onClick={exitLevel}>
                    맵으로
                  </button>
                  {hasNext && (
                    <button className="btn btn-primary" onClick={() => startLevel(play.levelId + 1)}>
                      다음 레벨 ▶
                    </button>
                  )}
                </div>
              </>
            ) : (
              <>
                <h2>💦 이동 횟수 소진...</h2>
                <p>다시 도전해보세요!</p>
                <div className="overlay-actions">
                  <button className="btn btn-ghost" onClick={exitLevel}>
                    맵으로
                  </button>
                  <button className="btn btn-primary" onClick={() => startLevel(play.levelId)}>
                    다시 도전
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
