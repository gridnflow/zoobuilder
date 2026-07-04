import { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Clone, ContactShadows, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { AnimalId } from '../game/assets';
import { animalModelUrl } from '../game/assets';
import { TASKS } from '../game/meta/tasks';

/** 우리가 완성된 동물들을 Cube Pets GLB 모델로 보여주는 3D 쇼케이스 */

function Animal({ id, x, phase }: { id: AnimalId; x: number; phase: number }) {
  const { scene } = useGLTF(animalModelUrl(id));
  const group = useRef<THREE.Group>(null);

  // 모델마다 크기가 달라 키를 1로 정규화하고 발이 바닥(y=0)에 닿게 보정
  const { scale, yOffset } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const s = 1 / Math.max(size.x, size.y, size.z);
    return { scale: s, yOffset: -box.min.y * s };
  }, [scene]);

  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.elapsedTime + phase;
    group.current.rotation.y = Math.sin(t * 0.5) * 0.6;
    group.current.position.y = Math.abs(Math.sin(t * 2.4)) * 0.05;
  });

  return (
    <group position={[x, 0, 0]}>
      <group ref={group}>
        <Clone object={scene} scale={scale} position={[0, yOffset, 0]} />
      </group>
    </group>
  );
}

// 씬 진입 즉시 로딩이 시작되도록 우리에 입주하는 동물 모델을 미리 받아둔다
for (const task of TASKS) {
  if (task.animal) useGLTF.preload(animalModelUrl(task.animal));
}

export function AnimalShowcase({ animals }: { animals: AnimalId[] }) {
  const spacing = 1.15;
  return (
    <Canvas
      className="showcase-canvas"
      dpr={[1, 2]}
      camera={{ position: [0, 1.1, 3.4], fov: 42 }}
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[2.5, 5, 3]} intensity={1.6} />
      <Suspense fallback={null}>
        {animals.map((id, i) => (
          <Animal key={id} id={id} x={(i - (animals.length - 1) / 2) * spacing} phase={i * 1.7} />
        ))}
        <ContactShadows position={[0, 0.001, 0]} opacity={0.35} scale={8} blur={2.4} far={1.4} />
      </Suspense>
    </Canvas>
  );
}
