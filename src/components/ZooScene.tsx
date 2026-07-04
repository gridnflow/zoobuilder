import { Suspense, lazy } from 'react';
import { useGameStore } from '../game/store';
import { TASKS, STORY_INTRO } from '../game/meta/tasks';
import { ParkCanvas } from './ParkCanvas';

// three.js가 무거워서 쇼케이스는 별도 청크로 분리
const AnimalShowcase = lazy(() =>
  import('./AnimalShowcase').then((m) => ({ default: m.AnimalShowcase })),
);

/** 동물원 씬 — 스토리 메타 진행. 별을 소모해 태스크를 완료하면 씬에 건물이 등장 */
export function ZooScene() {
  const stars = useGameStore((s) => s.stars);
  const completedTasks = useGameStore((s) => s.completedTasks);
  const buildNextTask = useGameStore((s) => s.buildNextTask);
  const setScreen = useGameStore((s) => s.setScreen);

  const nextTask = TASKS.find((t) => !completedTasks.includes(t.id));
  const residents = TASKS.filter((t) => t.animal && completedTasks.includes(t.id)).map(
    (t) => t.animal!,
  );

  return (
    <section className="zoo-scene">
      <p className="story-card">{STORY_INTRO}</p>

      <div className="park">
        <ParkCanvas completedTasks={completedTasks} nextTaskId={nextTask?.id ?? null} />
        <span className="park-progress">
          복원 진행 {completedTasks.length}/{TASKS.length}
        </span>
      </div>

      <div className="showcase-card">
        <strong className="showcase-title">🏡 입주한 동물 친구들</strong>
        {residents.length > 0 ? (
          <Suspense fallback={<p className="showcase-empty">동물 친구들이 오는 중...</p>}>
            <AnimalShowcase animals={residents} />
          </Suspense>
        ) : (
          <p className="showcase-empty">동물 우리를 지으면 친구들이 찾아와요!</p>
        )}
      </div>

      {nextTask ? (
        <div className="task-card">
          <div className="task-info">
            <strong>
              {nextTask.emoji} {nextTask.name}
            </strong>
            <p>{nextTask.story}</p>
          </div>
          <div className="task-actions">
            <button
              className="btn btn-primary"
              disabled={stars < nextTask.starCost}
              onClick={buildNextTask}
            >
              건설 ⭐{nextTask.starCost}
            </button>
            <button className="btn btn-accent" onClick={() => setScreen('map')}>
              퍼즐로 별 모으기 ▶
            </button>
          </div>
        </div>
      ) : (
        <div className="task-card">
          <div className="task-info">
            <strong>🎊 동물원 복원 완료!</strong>
            <p>할아버지의 동물원이 옛 영광을 되찾았습니다. 다음 챕터에서 만나요!</p>
          </div>
        </div>
      )}
    </section>
  );
}
