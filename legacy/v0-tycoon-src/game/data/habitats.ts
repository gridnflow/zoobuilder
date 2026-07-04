import type { HabitatTypeDef, Biome } from '../types';

export const HABITAT_TYPES: HabitatTypeDef[] = [
  { id: 'savanna', name: '사바나', emoji: '🌾', cost: 300, capacity: 4, incomeBonus: 1.0 },
  { id: 'jungle', name: '정글', emoji: '🌴', cost: 350, capacity: 4, incomeBonus: 1.05 },
  { id: 'arctic', name: '극지', emoji: '🧊', cost: 450, capacity: 3, incomeBonus: 1.15 },
  { id: 'desert', name: '사막', emoji: '🏜️', cost: 320, capacity: 4, incomeBonus: 1.0 },
];

export const HABITAT_BY_ID: Record<Biome, HabitatTypeDef> = Object.fromEntries(
  HABITAT_TYPES.map((h) => [h.id, h]),
) as Record<Biome, HabitatTypeDef>;
