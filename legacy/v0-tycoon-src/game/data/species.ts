import type { SpeciesDef } from '../types';

/** 종 카탈로그 — 바이옴 4종 × 희귀도 3~4단계 */
export const SPECIES: SpeciesDef[] = [
  // 사바나
  { id: 'zebra', name: '얼룩말', emoji: '🦓', biome: 'savanna', rarity: 'common', cost: 150, baseIncome: 1.0, appeal: 3 },
  { id: 'giraffe', name: '기린', emoji: '🦒', biome: 'savanna', rarity: 'rare', cost: 500, baseIncome: 2.2, appeal: 7 },
  { id: 'elephant', name: '코끼리', emoji: '🐘', biome: 'savanna', rarity: 'epic', cost: 1800, baseIncome: 5.0, appeal: 15 },
  { id: 'lion', name: '사자', emoji: '🦁', biome: 'savanna', rarity: 'legendary', cost: 6000, baseIncome: 11.0, appeal: 32 },
  // 정글
  { id: 'monkey', name: '원숭이', emoji: '🐒', biome: 'jungle', rarity: 'common', cost: 120, baseIncome: 0.9, appeal: 3 },
  { id: 'parrot', name: '앵무새', emoji: '🦜', biome: 'jungle', rarity: 'rare', cost: 450, baseIncome: 2.0, appeal: 6 },
  { id: 'gorilla', name: '고릴라', emoji: '🦍', biome: 'jungle', rarity: 'epic', cost: 1600, baseIncome: 4.6, appeal: 14 },
  { id: 'tiger', name: '호랑이', emoji: '🐯', biome: 'jungle', rarity: 'legendary', cost: 5500, baseIncome: 10.5, appeal: 30 },
  // 극지
  { id: 'penguin', name: '펭귄', emoji: '🐧', biome: 'arctic', rarity: 'common', cost: 180, baseIncome: 1.1, appeal: 4 },
  { id: 'seal', name: '물범', emoji: '🦭', biome: 'arctic', rarity: 'rare', cost: 550, baseIncome: 2.4, appeal: 7 },
  { id: 'polar_bear', name: '북극곰', emoji: '🐻‍❄️', biome: 'arctic', rarity: 'epic', cost: 2000, baseIncome: 5.4, appeal: 16 },
  // 사막
  { id: 'camel', name: '낙타', emoji: '🐪', biome: 'desert', rarity: 'common', cost: 140, baseIncome: 1.0, appeal: 3 },
  { id: 'snake', name: '뱀', emoji: '🐍', biome: 'desert', rarity: 'rare', cost: 400, baseIncome: 1.9, appeal: 6 },
  { id: 'fennec', name: '사막여우', emoji: '🦊', biome: 'desert', rarity: 'epic', cost: 1700, baseIncome: 4.8, appeal: 15 },
];

export const SPECIES_BY_ID: Record<string, SpeciesDef> = Object.fromEntries(
  SPECIES.map((s) => [s.id, s]),
);

export const RARITY_LABEL: Record<SpeciesDef['rarity'], string> = {
  common: '일반',
  rare: '희귀',
  epic: '영웅',
  legendary: '전설',
};
