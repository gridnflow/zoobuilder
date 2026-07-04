import type { AnimalInstance, Plot, Rarity } from './types';
import { SPECIES_BY_ID } from './data/species';
import { HABITAT_BY_ID } from './data/habitats';

export const RARITY_MULT: Record<Rarity, number> = {
  common: 1,
  rare: 1.6,
  epic: 2.5,
  legendary: 4,
};

/** 같은 종 2마리 이상이 함께 있으면 사회성 보너스 */
const PAIR_BONUS = 1.25;

/** 방문객 1명이 초당 지불하는 입장료 수익 */
const TICKET_RATE = 0.1;

/** 서식지 하나의 초당 수익 */
export function habitatIncomePerSec(
  plot: Plot,
  animals: Record<string, AnimalInstance>,
): number {
  if (!plot.habitat) return 0;
  const def = HABITAT_BY_ID[plot.habitat.type];
  const counts: Record<string, number> = {};
  let income = 0;
  for (const id of plot.habitat.animalIds) {
    const animal = animals[id];
    if (!animal) continue;
    const species = SPECIES_BY_ID[animal.speciesId];
    if (!species) continue;
    counts[species.id] = (counts[species.id] ?? 0) + 1;
    income += species.baseIncome * RARITY_MULT[species.rarity];
  }
  // 같은 종 페어 보너스: 해당 종의 수익에만 적용되는 대신,
  // MVP에서는 페어가 하나라도 있으면 서식지 전체에 적용해 단순화
  const hasPair = Object.values(counts).some((c) => c >= 2);
  return income * def.incomeBonus * (hasPair ? PAIR_BONUS : 1);
}

/** 동물원 전체 매력도 (방문객 수 결정) */
export function totalAppeal(
  plots: Plot[],
  animals: Record<string, AnimalInstance>,
): number {
  let appeal = 0;
  for (const plot of plots) {
    if (!plot.habitat) continue;
    for (const id of plot.habitat.animalIds) {
      const animal = animals[id];
      if (!animal) continue;
      appeal += SPECIES_BY_ID[animal.speciesId]?.appeal ?? 0;
    }
  }
  return appeal;
}

export function visitorsFromAppeal(appeal: number): number {
  return Math.floor(5 + appeal * 0.8);
}

/** 동물원 전체 초당 수익 (이벤트 배율 미적용) */
export function zooIncomePerSec(
  plots: Plot[],
  animals: Record<string, AnimalInstance>,
): number {
  const animalIncome = plots.reduce(
    (sum, p) => sum + habitatIncomePerSec(p, animals),
    0,
  );
  const ticketIncome = visitorsFromAppeal(totalAppeal(plots, animals)) * TICKET_RATE;
  return animalIncome + ticketIncome;
}

/** 플롯 해금 비용 — 해금할수록 비싸짐 */
export function plotUnlockCost(unlockedCount: number, initialUnlocked: number): number {
  const extra = Math.max(0, unlockedCount - initialUnlocked);
  return Math.round(500 * Math.pow(1.6, extra));
}

export function formatMoney(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1)}K`;
  return Math.floor(n).toLocaleString();
}
