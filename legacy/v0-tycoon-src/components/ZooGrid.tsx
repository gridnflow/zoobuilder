import { useGameStore, GRID_SIZE, INITIAL_UNLOCKED } from '../game/store';
import { HABITAT_BY_ID } from '../game/data/habitats';
import { SPECIES_BY_ID } from '../game/data/species';
import { plotUnlockCost, formatMoney } from '../game/economy';
import type { ReactNode } from 'react';
import type { Plot } from '../game/types';

function PlotTile({ plot }: { plot: Plot }) {
  const selectedPlot = useGameStore((s) => s.selectedPlot);
  const selectPlot = useGameStore((s) => s.selectPlot);
  const animals = useGameStore((s) => s.animals);
  const unlockedCount = useGameStore(
    (s) => s.plots.filter((p) => p.unlocked).length,
  );

  const selected = selectedPlot === plot.index;
  const classes = ['plot'];
  if (!plot.unlocked) classes.push('plot-locked');
  else if (!plot.habitat) classes.push('plot-empty');
  else classes.push(`plot-${plot.habitat.type}`);
  if (selected) classes.push('plot-selected');

  let content: ReactNode;
  if (!plot.unlocked) {
    content = (
      <span className="plot-lock">
        🔒
        <small>{formatMoney(plotUnlockCost(unlockedCount, INITIAL_UNLOCKED.length))}G</small>
      </span>
    );
  } else if (!plot.habitat) {
    content = <span className="plot-plus">＋</span>;
  } else {
    const def = HABITAT_BY_ID[plot.habitat.type];
    content = (
      <>
        <span className="plot-biome">{def.emoji}</span>
        <span className="plot-animals">
          {plot.habitat.animalIds
            .map((id) => SPECIES_BY_ID[animals[id]?.speciesId ?? '']?.emoji ?? '')
            .join('')}
        </span>
      </>
    );
  }

  return (
    <button
      className={classes.join(' ')}
      onClick={() => selectPlot(selected ? null : plot.index)}
    >
      {content}
    </button>
  );
}

export function ZooGrid() {
  const plots = useGameStore((s) => s.plots);
  return (
    <div
      className="zoo-grid"
      style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)` }}
    >
      {plots.map((plot) => (
        <PlotTile key={plot.index} plot={plot} />
      ))}
    </div>
  );
}
