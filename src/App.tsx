import { useGameStore } from './game/store';
import { ZooScene } from './components/ZooScene';
import { SagaMap } from './components/SagaMap';
import { PlayScreen } from './components/PlayScreen';

export default function App() {
  const screen = useGameStore((s) => s.screen);
  const stars = useGameStore((s) => s.stars);
  const reset = useGameStore((s) => s.reset);

  return (
    <div className="app">
      <header className="top-bar">
        <h1 className="title">
          🦁 <span className="title-text">Animal Kingdom</span>
        </h1>
        <span className="star-count" data-testid="stars">
          ⭐ {stars}
        </span>
        <button
          className="btn btn-ghost"
          onClick={() => {
            if (window.confirm('진행 상황을 초기화할까요?')) reset();
          }}
        >
          초기화
        </button>
      </header>
      {screen === 'zoo' && <ZooScene />}
      {screen === 'map' && <SagaMap />}
      {screen === 'play' && <PlayScreen />}
    </div>
  );
}
