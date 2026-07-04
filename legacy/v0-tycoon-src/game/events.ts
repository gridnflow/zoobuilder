import type { EventDef } from './types';

export const EVENTS: EventDef[] = [
  {
    id: 'visitor_surge',
    name: '방문객 급증',
    description: 'SNS에서 동물원이 화제! 30초간 수익 2배',
    weight: 4,
    incomeMult: 2,
    durationSec: 30,
  },
  {
    id: 'tv_feature',
    name: 'TV 출연',
    description: '다큐멘터리 촬영! 20초간 수익 3배',
    weight: 2,
    incomeMult: 3,
    durationSec: 20,
  },
  {
    id: 'storm',
    name: '폭풍우',
    description: '악천후로 방문객 감소... 25초간 수익 절반',
    weight: 3,
    incomeMult: 0.5,
    durationSec: 25,
  },
  {
    id: 'donation',
    name: '익명의 기부',
    description: '동물 애호가의 깜짝 기부금이 도착했습니다!',
    weight: 3,
    instantBonus: 400,
  },
];

/** 가중치 기반 랜덤 이벤트 선택 */
export function pickRandomEvent(): EventDef {
  const total = EVENTS.reduce((s, e) => s + e.weight, 0);
  let roll = Math.random() * total;
  for (const e of EVENTS) {
    roll -= e.weight;
    if (roll <= 0) return e;
  }
  return EVENTS[0];
}
