import { useGameStore } from '../game/store';
import { formatMoney, zooIncomePerSec, totalAppeal } from '../game/economy';

export function HUD() {
  const money = useGameStore((s) => s.money);
  const visitors = useGameStore((s) => s.visitors);
  const plots = useGameStore((s) => s.plots);
  const animals = useGameStore((s) => s.animals);
  const activeEvent = useGameStore((s) => s.activeEvent);
  const reset = useGameStore((s) => s.reset);

  const income = zooIncomePerSec(plots, animals) * (activeEvent?.incomeMult ?? 1);
  const appeal = totalAppeal(plots, animals);

  return (
    <header className="hud">
      <h1 className="hud-title">🦁 Animal Kingdom</h1>
      <div className="hud-stats">
        <span className="stat">💰 {formatMoney(money)}G</span>
        <span className="stat">📈 +{income.toFixed(1)}G/s</span>
        <span className="stat">🚶 방문객 {visitors}명</span>
        <span className="stat">⭐ 매력도 {appeal}</span>
      </div>
      {activeEvent && (
        <div
          className={`event-banner ${activeEvent.incomeMult < 1 ? 'event-bad' : 'event-good'}`}
        >
          📢 {activeEvent.name} — {activeEvent.description}
        </div>
      )}
      <button
        className="btn btn-ghost"
        onClick={() => {
          if (window.confirm('저장 데이터를 초기화하고 새로 시작할까요?')) reset();
        }}
      >
        초기화
      </button>
    </header>
  );
}
