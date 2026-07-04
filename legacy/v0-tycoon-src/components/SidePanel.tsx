import { useGameStore, INITIAL_UNLOCKED } from '../game/store';
import { HABITAT_TYPES, HABITAT_BY_ID } from '../game/data/habitats';
import { SPECIES, SPECIES_BY_ID, RARITY_LABEL } from '../game/data/species';
import { plotUnlockCost, formatMoney } from '../game/economy';

/** 잠긴 플롯: 해금 메뉴 */
function UnlockMenu({ plotIndex }: { plotIndex: number }) {
  const money = useGameStore((s) => s.money);
  const unlockedCount = useGameStore(
    (s) => s.plots.filter((p) => p.unlocked).length,
  );
  const unlockPlot = useGameStore((s) => s.unlockPlot);
  const cost = plotUnlockCost(unlockedCount, INITIAL_UNLOCKED.length);

  return (
    <div>
      <h2>🔒 미개척 부지</h2>
      <p>부지를 개척하면 새 서식지를 지을 수 있습니다.</p>
      <button
        className="btn btn-primary"
        disabled={money < cost}
        onClick={() => unlockPlot(plotIndex)}
      >
        개척하기 ({formatMoney(cost)}G)
      </button>
    </div>
  );
}

/** 빈 플롯: 서식지 건설 메뉴 */
function BuildMenu({ plotIndex }: { plotIndex: number }) {
  const money = useGameStore((s) => s.money);
  const buildHabitat = useGameStore((s) => s.buildHabitat);

  return (
    <div>
      <h2>🏗️ 서식지 건설</h2>
      <ul className="item-list">
        {HABITAT_TYPES.map((h) => (
          <li key={h.id} className="item-row">
            <span className="item-name">
              {h.emoji} {h.name}
            </span>
            <span className="item-meta">
              수용 {h.capacity} · 배율 ×{h.incomeBonus}
            </span>
            <button
              className="btn btn-primary"
              disabled={money < h.cost}
              onClick={() => buildHabitat(plotIndex, h.id)}
            >
              {formatMoney(h.cost)}G
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** 서식지가 있는 플롯: 동물 관리 + 상점 + 번식 */
function HabitatDetail({ plotIndex }: { plotIndex: number }) {
  const plot = useGameStore((s) => s.plots[plotIndex]);
  const money = useGameStore((s) => s.money);
  const animals = useGameStore((s) => s.animals);
  const buyAnimal = useGameStore((s) => s.buyAnimal);
  const breed = useGameStore((s) => s.breed);

  if (!plot.habitat) return null;
  const habitat = plot.habitat;
  const def = HABITAT_BY_ID[habitat.type];
  const residents = habitat.animalIds
    .map((id) => animals[id])
    .filter(Boolean);
  const full = residents.length >= def.capacity;
  const cooldownLeft = Math.max(
    0,
    Math.ceil((habitat.lastBreedAt + 60_000 - Date.now()) / 1000),
  );

  // 이 서식지에서 번식 가능한 종 (2마리 이상 보유)
  const speciesCounts = new Map<string, number>();
  for (const a of residents) {
    speciesCounts.set(a.speciesId, (speciesCounts.get(a.speciesId) ?? 0) + 1);
  }
  const breedable = [...speciesCounts.entries()].filter(([, c]) => c >= 2);

  return (
    <div>
      <h2>
        {def.emoji} {def.name} 서식지{' '}
        <small>
          ({residents.length}/{def.capacity})
        </small>
      </h2>

      <h3>🐾 거주 동물</h3>
      {residents.length === 0 ? (
        <p className="muted">아직 동물이 없습니다. 아래에서 데려오세요!</p>
      ) : (
        <ul className="item-list">
          {residents.map((a) => {
            const sp = SPECIES_BY_ID[a.speciesId];
            return (
              <li key={a.id} className="item-row">
                <span className="item-name">
                  {sp.emoji} {a.nickname}
                </span>
                <span className={`badge badge-${sp.rarity}`}>
                  {RARITY_LABEL[sp.rarity]}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {breedable.length > 0 && (
        <>
          <h3>💕 번식 센터</h3>
          {breedable.map(([speciesId]) => {
            const sp = SPECIES_BY_ID[speciesId];
            const cost = Math.round(sp.cost * 0.4);
            return (
              <div key={speciesId} className="item-row">
                <span className="item-name">
                  {sp.emoji} {sp.name} 번식 (성공률 70%)
                </span>
                <button
                  className="btn btn-primary"
                  disabled={full || money < cost || cooldownLeft > 0}
                  onClick={() => breed(plotIndex, speciesId)}
                >
                  {cooldownLeft > 0 ? `대기 ${cooldownLeft}s` : `${formatMoney(cost)}G`}
                </button>
              </div>
            );
          })}
        </>
      )}

      <h3>🛒 동물 상점 ({def.name} 전용)</h3>
      <ul className="item-list">
        {SPECIES.filter((sp) => sp.biome === habitat.type).map((sp) => (
          <li key={sp.id} className="item-row">
            <span className="item-name">
              {sp.emoji} {sp.name}
            </span>
            <span className={`badge badge-${sp.rarity}`}>
              {RARITY_LABEL[sp.rarity]}
            </span>
            <span className="item-meta">+{sp.baseIncome}G/s</span>
            <button
              className="btn btn-primary"
              disabled={full || money < sp.cost}
              onClick={() => buyAnimal(plotIndex, sp.id)}
            >
              {formatMoney(sp.cost)}G
            </button>
          </li>
        ))}
      </ul>
      {full && <p className="muted">⚠️ 서식지가 가득 찼습니다.</p>}
    </div>
  );
}

export function SidePanel() {
  const selectedPlot = useGameStore((s) => s.selectedPlot);
  const plot = useGameStore((s) =>
    s.selectedPlot === null ? null : s.plots[s.selectedPlot],
  );

  return (
    <aside className="side-panel">
      {plot === null || selectedPlot === null ? (
        <div>
          <h2>📋 안내</h2>
          <p>맵에서 칸을 선택하세요.</p>
          <ul className="guide">
            <li>＋ 빈 부지 → 서식지 건설</li>
            <li>🔒 잠긴 부지 → 개척</li>
            <li>서식지 → 동물 구매·번식</li>
          </ul>
        </div>
      ) : !plot.unlocked ? (
        <UnlockMenu plotIndex={selectedPlot} />
      ) : !plot.habitat ? (
        <BuildMenu plotIndex={selectedPlot} />
      ) : (
        <HabitatDetail plotIndex={selectedPlot} />
      )}
    </aside>
  );
}
