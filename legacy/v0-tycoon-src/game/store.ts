import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ActiveEvent, AnimalInstance, Biome, Plot } from './types';
import { SPECIES_BY_ID } from './data/species';
import { HABITAT_BY_ID } from './data/habitats';
import {
  plotUnlockCost,
  zooIncomePerSec,
  totalAppeal,
  visitorsFromAppeal,
} from './economy';
import { pickRandomEvent } from './events';

export const GRID_SIZE = 5;
const INITIAL_UNLOCKED = [6, 7, 8, 11, 12, 13, 16, 17, 18]; // 중앙 3x3
const BREED_COOLDOWN_MS = 60_000;
const BREED_SUCCESS_RATE = 0.7;
/** 오프라인 수익: 최대 8시간, 효율 50% */
const OFFLINE_CAP_SEC = 8 * 3600;
const OFFLINE_EFFICIENCY = 0.5;
/** 평균 75초마다 랜덤 이벤트 발생 */
const EVENT_CHANCE_PER_SEC = 1 / 75;
const MAX_LOG = 30;

let nextId = 1;
function genId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${nextId++}`;
}

function initialPlots(): Plot[] {
  return Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => ({
    index: i,
    unlocked: INITIAL_UNLOCKED.includes(i),
    habitat: null,
  }));
}

export interface GameState {
  money: number;
  visitors: number;
  lastTick: number;
  plots: Plot[];
  animals: Record<string, AnimalInstance>;
  activeEvent: ActiveEvent | null;
  selectedPlot: number | null;
  log: string[];

  // --- actions ---
  selectPlot: (index: number | null) => void;
  buildHabitat: (plotIndex: number, biome: Biome) => void;
  buyAnimal: (plotIndex: number, speciesId: string) => void;
  breed: (plotIndex: number, speciesId: string) => void;
  unlockPlot: (plotIndex: number) => void;
  tick: (dtSec: number) => void;
  applyOfflineEarnings: () => void;
  reset: () => void;
}

function addLog(log: string[], msg: string): string[] {
  return [msg, ...log].slice(0, MAX_LOG);
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      money: 1000,
      visitors: 5,
      lastTick: Date.now(),
      plots: initialPlots(),
      animals: {},
      activeEvent: null,
      selectedPlot: null,
      log: ['🎉 Animal Kingdom에 오신 것을 환영합니다! 서식지를 건설해보세요.'],

      selectPlot: (index) => set({ selectedPlot: index }),

      buildHabitat: (plotIndex, biome) => {
        const { money, plots, log } = get();
        const plot = plots[plotIndex];
        const def = HABITAT_BY_ID[biome];
        if (!plot || !plot.unlocked || plot.habitat || money < def.cost) return;
        set({
          money: money - def.cost,
          plots: plots.map((p) =>
            p.index === plotIndex
              ? { ...p, habitat: { type: biome, animalIds: [], lastBreedAt: 0 } }
              : p,
          ),
          log: addLog(log, `${def.emoji} ${def.name} 서식지를 건설했습니다.`),
        });
      },

      buyAnimal: (plotIndex, speciesId) => {
        const { money, plots, animals, log } = get();
        const plot = plots[plotIndex];
        const species = SPECIES_BY_ID[speciesId];
        if (!plot?.habitat || !species) return;
        const def = HABITAT_BY_ID[plot.habitat.type];
        if (
          species.biome !== plot.habitat.type ||
          plot.habitat.animalIds.length >= def.capacity ||
          money < species.cost
        )
          return;

        const count = Object.values(animals).filter(
          (a) => a.speciesId === speciesId,
        ).length;
        const animal: AnimalInstance = {
          id: genId('animal'),
          speciesId,
          nickname: `${species.name} ${count + 1}호`,
          bornAt: Date.now(),
          fromBreeding: false,
        };
        set({
          money: money - species.cost,
          animals: { ...animals, [animal.id]: animal },
          plots: plots.map((p) =>
            p.index === plotIndex
              ? {
                  ...p,
                  habitat: {
                    ...p.habitat!,
                    animalIds: [...p.habitat!.animalIds, animal.id],
                  },
                }
              : p,
          ),
          log: addLog(log, `${species.emoji} ${animal.nickname}를 데려왔습니다!`),
        });
      },

      breed: (plotIndex, speciesId) => {
        const { money, plots, animals, log } = get();
        const plot = plots[plotIndex];
        const species = SPECIES_BY_ID[speciesId];
        if (!plot?.habitat || !species) return;
        const def = HABITAT_BY_ID[plot.habitat.type];
        const sameSpecies = plot.habitat.animalIds.filter(
          (id) => animals[id]?.speciesId === speciesId,
        );
        const breedCost = Math.round(species.cost * 0.4);
        const now = Date.now();
        if (
          sameSpecies.length < 2 ||
          plot.habitat.animalIds.length >= def.capacity ||
          money < breedCost ||
          now - plot.habitat.lastBreedAt < BREED_COOLDOWN_MS
        )
          return;

        const success = Math.random() < BREED_SUCCESS_RATE;
        if (!success) {
          set({
            money: money - breedCost,
            plots: plots.map((p) =>
              p.index === plotIndex
                ? { ...p, habitat: { ...p.habitat!, lastBreedAt: now } }
                : p,
            ),
            log: addLog(log, `💔 ${species.name} 번식에 실패했습니다...`),
          });
          return;
        }

        const count = Object.values(animals).filter(
          (a) => a.speciesId === speciesId,
        ).length;
        const baby: AnimalInstance = {
          id: genId('animal'),
          speciesId,
          nickname: `아기 ${species.name} ${count + 1}호`,
          bornAt: now,
          fromBreeding: true,
        };
        set({
          money: money - breedCost,
          animals: { ...animals, [baby.id]: baby },
          plots: plots.map((p) =>
            p.index === plotIndex
              ? {
                  ...p,
                  habitat: {
                    ...p.habitat!,
                    animalIds: [...p.habitat!.animalIds, baby.id],
                    lastBreedAt: now,
                  },
                }
              : p,
          ),
          log: addLog(log, `👶 ${species.emoji} ${baby.nickname}가 태어났습니다!`),
        });
      },

      unlockPlot: (plotIndex) => {
        const { money, plots, log } = get();
        const plot = plots[plotIndex];
        if (!plot || plot.unlocked) return;
        const unlockedCount = plots.filter((p) => p.unlocked).length;
        const cost = plotUnlockCost(unlockedCount, INITIAL_UNLOCKED.length);
        if (money < cost) return;
        set({
          money: money - cost,
          plots: plots.map((p) =>
            p.index === plotIndex ? { ...p, unlocked: true } : p,
          ),
          log: addLog(log, `🗺️ 새 부지를 개척했습니다! (-${cost}G)`),
        });
      },

      tick: (dtSec) => {
        const state = get();
        const now = Date.now();
        let { activeEvent, log, money } = state;

        // 이벤트 만료 처리
        if (activeEvent && now >= activeEvent.endsAt) {
          log = addLog(log, `⏱️ 이벤트 종료: ${activeEvent.name}`);
          activeEvent = null;
        }

        // 신규 이벤트 발생 판정
        if (!activeEvent && Math.random() < EVENT_CHANCE_PER_SEC * dtSec) {
          const def = pickRandomEvent();
          if (def.instantBonus) {
            money += def.instantBonus;
            log = addLog(log, `🎁 ${def.name}: ${def.description} (+${def.instantBonus}G)`);
          } else {
            activeEvent = {
              id: def.id,
              name: def.name,
              description: def.description,
              incomeMult: def.incomeMult ?? 1,
              endsAt: now + (def.durationSec ?? 30) * 1000,
            };
            log = addLog(log, `📢 이벤트 발생: ${def.name} — ${def.description}`);
          }
        }

        const mult = activeEvent?.incomeMult ?? 1;
        const income = zooIncomePerSec(state.plots, state.animals) * mult * dtSec;
        const visitors = Math.round(
          visitorsFromAppeal(totalAppeal(state.plots, state.animals)) * mult,
        );

        set({
          money: money + income,
          visitors,
          lastTick: now,
          activeEvent,
          log,
        });
      },

      applyOfflineEarnings: () => {
        const state = get();
        const elapsedSec = (Date.now() - state.lastTick) / 1000;
        if (elapsedSec < 30) return;
        const effectiveSec = Math.min(elapsedSec, OFFLINE_CAP_SEC);
        const earned = Math.floor(
          zooIncomePerSec(state.plots, state.animals) *
            effectiveSec *
            OFFLINE_EFFICIENCY,
        );
        if (earned <= 0) return;
        set({
          money: state.money + earned,
          lastTick: Date.now(),
          log: addLog(
            state.log,
            `🌙 자리를 비운 동안 동물원이 ${earned}G를 벌었습니다!`,
          ),
        });
      },

      reset: () =>
        set({
          money: 1000,
          visitors: 5,
          lastTick: Date.now(),
          plots: initialPlots(),
          animals: {},
          activeEvent: null,
          selectedPlot: null,
          log: ['🔄 동물원을 새로 시작했습니다.'],
        }),
    }),
    {
      name: 'zoobuilder-save',
      partialize: (s) => ({
        money: s.money,
        visitors: s.visitors,
        lastTick: s.lastTick,
        plots: s.plots,
        animals: s.animals,
        log: s.log,
      }),
    },
  ),
);

export { INITIAL_UNLOCKED };
