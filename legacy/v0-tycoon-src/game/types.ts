/** 서식지 생태 타입 (바이옴) */
export type Biome = 'savanna' | 'jungle' | 'arctic' | 'desert';

/** 동물 희귀도 */
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

/** 종(species) 정의 — 정적 카탈로그 데이터 */
export interface SpeciesDef {
  id: string;
  name: string;
  emoji: string;
  biome: Biome;
  rarity: Rarity;
  /** 구매 비용 */
  cost: number;
  /** 초당 기본 수익 */
  baseIncome: number;
  /** 방문객 유치력 */
  appeal: number;
}

/** 서식지 타입 정의 — 정적 카탈로그 데이터 */
export interface HabitatTypeDef {
  id: Biome;
  name: string;
  emoji: string;
  cost: number;
  /** 수용 가능한 동물 수 */
  capacity: number;
  /** 서식지 수익 배율 */
  incomeBonus: number;
}

/** 동물 개체 인스턴스 — 런타임 상태 */
export interface AnimalInstance {
  id: string;
  speciesId: string;
  nickname: string;
  bornAt: number;
  fromBreeding: boolean;
}

/** 서식지 인스턴스 (플롯 위에 건설됨) */
export interface HabitatInstance {
  type: Biome;
  animalIds: string[];
  /** 마지막 번식 시각 (쿨다운 계산용, epoch ms) */
  lastBreedAt: number;
}

/** 동물원 맵의 한 칸 */
export interface Plot {
  index: number;
  unlocked: boolean;
  habitat: HabitatInstance | null;
}

/** 진행 중인 이벤트 */
export interface ActiveEvent {
  id: string;
  name: string;
  description: string;
  incomeMult: number;
  endsAt: number;
}

/** 이벤트 정의 */
export interface EventDef {
  id: string;
  name: string;
  description: string;
  weight: number;
  /** 지속형 이벤트: 수익 배율과 지속 시간(초) */
  incomeMult?: number;
  durationSec?: number;
  /** 즉발형 이벤트: 일회성 보너스 골드 */
  instantBonus?: number;
}
