/**
 * Kenney "Cube Pets" 에셋 팩 (kenney_cube-pets_1.0, CC0) 헬퍼.
 * public/assets/animals — 2D 프리뷰 PNG (보드 타일·UI용)
 * public/assets/models  — GLB 3D 모델 (동물원 씬용, Textures/colormap.png 참조)
 */

export const ANIMAL_IDS = [
  'beaver', 'bee', 'bunny', 'cat', 'caterpillar', 'chick', 'cow', 'crab',
  'deer', 'dog', 'elephant', 'fish', 'fox', 'giraffe', 'hog', 'koala',
  'lion', 'monkey', 'panda', 'parrot', 'penguin', 'pig', 'polar', 'tiger',
] as const;

export type AnimalId = (typeof ANIMAL_IDS)[number];

export function animalImageUrl(id: AnimalId): string {
  return `${import.meta.env.BASE_URL}assets/animals/animal-${id}.png`;
}

export function animalModelUrl(id: AnimalId): string {
  return `${import.meta.env.BASE_URL}assets/models/animal-${id}.glb`;
}
