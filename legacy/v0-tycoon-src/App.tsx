import { useGameLoop } from './game/useGameLoop';
import { HUD } from './components/HUD';
import { ZooGrid } from './components/ZooGrid';
import { SidePanel } from './components/SidePanel';
import { LogPanel } from './components/LogPanel';

export default function App() {
  useGameLoop();
  return (
    <div className="app">
      <HUD />
      <main className="main">
        <div className="map-column">
          <ZooGrid />
          <LogPanel />
        </div>
        <SidePanel />
      </main>
    </div>
  );
}
