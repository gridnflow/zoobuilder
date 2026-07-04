import { useGameStore } from '../game/store';

export function LogPanel() {
  const log = useGameStore((s) => s.log);
  return (
    <section className="log-panel">
      <h3>📜 동물원 소식</h3>
      <ul>
        {log.map((msg, i) => (
          <li key={`${i}-${msg}`}>{msg}</li>
        ))}
      </ul>
    </section>
  );
}
