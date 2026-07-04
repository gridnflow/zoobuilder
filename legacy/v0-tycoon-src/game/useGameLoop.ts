import { useEffect } from 'react';
import { useGameStore } from './store';

const TICK_MS = 1000;

/** 1초 간격 게임 틱 + 마운트 시 오프라인 수익 정산 */
export function useGameLoop() {
  useEffect(() => {
    useGameStore.getState().applyOfflineEarnings();
    const timer = setInterval(() => {
      useGameStore.getState().tick(TICK_MS / 1000);
    }, TICK_MS);
    return () => clearInterval(timer);
  }, []);
}
