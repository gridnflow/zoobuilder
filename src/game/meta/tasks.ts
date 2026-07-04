/** 동물원 복원 스토리 — 별을 소모해 순서대로 완료하는 건설 태스크 */

import type { AnimalId } from '../assets';

export interface BuildTask {
  id: string;
  name: string;
  emoji: string;
  starCost: number;
  story: string;
  /** 이 태스크로 입주하는 동물 (Cube Pets 에셋) — 씬에 3D 모델로 등장 */
  animal?: AnimalId;
}

export const STORY_INTRO =
  '📖 할아버지가 남긴 낡은 동물원... 퍼즐을 풀어 ⭐별을 모으고, 옛 영광을 되찾아주세요!';

export const TASKS: BuildTask[] = [
  { id: 'gate', name: '정문 게이트 수리', emoji: '🏛️', starCost: 1, story: '녹슨 정문부터 고쳐야 손님이 들어올 수 있어요.' },
  { id: 'ticket', name: '매표소 설치', emoji: '🎫', starCost: 1, story: '입장권을 팔 곳이 필요하죠!' },
  { id: 'lion_den', name: '사자 우리 복원', emoji: '🦁', starCost: 2, story: '동물원의 왕, 사자 심바가 돌아옵니다.', animal: 'lion' },
  { id: 'fountain', name: '분수대 광장', emoji: '⛲', starCost: 1, story: '반짝이는 분수대는 동물원의 중심이 될 거예요.' },
  { id: 'penguin_pool', name: '펭귄 풀장 개장', emoji: '🐧', starCost: 2, story: '시원한 풀장에 펭귄 가족이 입주해요.', animal: 'penguin' },
  { id: 'cafe', name: '스낵 카페 오픈', emoji: '☕', starCost: 1, story: '츄러스 냄새가 솔솔~ 방문객이 좋아할 거예요.' },
  { id: 'jungle_gym', name: '원숭이 정글짐', emoji: '🐵', starCost: 2, story: '장난꾸러기 원숭이들의 놀이터를 지어요.', animal: 'monkey' },
  { id: 'gift_shop', name: '기념품 가게', emoji: '🎁', starCost: 2, story: '동물 인형이 가득한 기념품 가게!' },
  { id: 'elephant_field', name: '코끼리 초원', emoji: '🐘', starCost: 2, story: '드넓은 초원을 아기 코끼리가 성큼성큼 걸어요.', animal: 'elephant' },
  { id: 'tiger_forest', name: '호랑이 숲', emoji: '🐯', starCost: 2, story: '대나무 숲 사이로 호랑이가 어슬렁~ 돌아왔어요.', animal: 'tiger' },
  { id: 'ferris_wheel', name: '대관람차 건설', emoji: '🎡', starCost: 3, story: '동물원의 랜드마크! 할아버지의 오랜 꿈이었어요.' },
];
