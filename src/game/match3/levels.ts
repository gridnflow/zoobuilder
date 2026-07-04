import type { TileKind } from './engine';

export interface LevelGoal {
  kind: TileKind;
  count: number;
}

export interface LevelDef {
  id: number;
  moves: number;
  goals: LevelGoal[];
  story: string;
}

export const LEVELS: LevelDef[] = [
  { id: 1, moves: 20, goals: [{ kind: 'lion', count: 12 }], story: '사자 심바가 배고파해요! 사자 타일을 모아 먹이를 준비하세요.' },
  { id: 2, moves: 20, goals: [{ kind: 'penguin', count: 14 }], story: '펭귄 가족이 이사 올 준비 중! 펭귄 타일을 모으세요.' },
  { id: 3, moves: 22, goals: [{ kind: 'elephant', count: 12 }, { kind: 'monkey', count: 12 }], story: '코끼리와 원숭이가 동시에 도착했어요. 둘 다 챙겨주세요!' },
  { id: 4, moves: 20, goals: [{ kind: 'tiger', count: 16 }], story: '수줍은 호랑이가 숨어 있어요. 호랑이 타일로 마음을 열어주세요.' },
  { id: 5, moves: 24, goals: [{ kind: 'lion', count: 14 }, { kind: 'penguin', count: 14 }], story: '사자와 펭귄의 합동 공연 준비! 무대를 꾸며봅시다.' },
  { id: 6, moves: 22, goals: [{ kind: 'monkey', count: 18 }], story: '원숭이들이 정글짐에서 파티를 열어요. 바나나를 잔뜩 모으세요!' },
  { id: 7, moves: 26, goals: [{ kind: 'elephant', count: 15 }, { kind: 'tiger', count: 15 }], story: '사파리 구역 개장 임박! 코끼리와 호랑이를 데려오세요.' },
  { id: 8, moves: 24, goals: [{ kind: 'lion', count: 12 }, { kind: 'penguin', count: 12 }, { kind: 'monkey', count: 12 }], story: '개장 기념 대축제! 모든 동물 친구들을 불러 모으세요.' },
];

/** 남은 이동 수에 따라 별 1~3개 지급 */
export function starsForWin(movesLeft: number): number {
  return 1 + (movesLeft >= 3 ? 1 : 0) + (movesLeft >= 7 ? 1 : 0);
}
