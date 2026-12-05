/** Hook del período de prueba: cuenta solo mientras la app está en primer plano. */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import {
  TRIAL_LIMIT_MS,
  isTrialExpired,
  loadTrialExpired,
  loadTrialUsedMs,
  markTrialExpired,
  remainingMs,
  saveTrialUsedMs,
} from '../utils/trial';

const TICK_MS = 1000;
const TICKS_PER_SAVE = 10;

export interface TrialTimerState {
  expired: boolean;
  remainingMs: number;
  usedMs: number;
}

export function useTrialTimer(): TrialTimerState {
  const [hydrated, setHydrated] = useState(false);
  const [expired, setExpired] = useState(false);
  const [usedMs, setUsedMs] = useState(0);

  // El acumulador vive en un ref: contar no debe depender de rerenders.
  const usedMsRef = useRef(0);

  /** Congela el conteo y bloquea la app; llamarlo dos veces termina igual. */
  const expireNow = useCallback(() => {
    usedMsRef.current = TRIAL_LIMIT_MS;
    setUsedMs(TRIAL_LIMIT_MS);
    setExpired(true);
    void markTrialExpired();
  }, []);

  // Hidratación: restaura el estado persistido una sola vez al montar.
  useEffect(() => {
    let cancelled = false;
    const hydrate = async () => {
      const [persistedUsed, persistedExpired] = await Promise.all([
        loadTrialUsedMs(),
        loadTrialExpired(),
      ]);
      if (cancelled) return;
      usedMsRef.current = persistedUsed;
      setUsedMs(persistedUsed);
      // Recuperación tras un crash: tiempo agotado sin marca guardada.
      if (persistedExpired || isTrialExpired(persistedUsed)) {
        expireNow();
      }
      setHydrated(true);
    };
    void hydrate();
    return () => {
      cancelled = true;
    };
  }, [expireNow]);

  // Conteo: 1 tick por segundo; el intervalo solo existe mientras la prueba vive.
  useEffect(() => {
    if (!hydrated || expired) return undefined;

    let lastTick = Date.now();
    let ticksSinceSave = 0;

    const intervalId = setInterval(() => {
      const now = Date.now();
      const delta = now - lastTick;
      lastTick = now;
      // El tiempo corre únicamente en primer plano.
      if (AppState.currentState !== 'active') return;

      usedMsRef.current += delta;
      ticksSinceSave += 1;

      if (isTrialExpired(usedMsRef.current)) {
        expireNow();
        return;
      }
      setUsedMs(usedMsRef.current);

      if (ticksSinceSave >= TICKS_PER_SAVE) {
        ticksSinceSave = 0;
        void saveTrialUsedMs(usedMsRef.current);
      }
    }, TICK_MS);

    return () => {
      clearInterval(intervalId);
      // Persiste al desmontar; al expirar guarda el valor final (idempotente).
      void saveTrialUsedMs(usedMsRef.current);
    };
  }, [hydrated, expired, expireNow]);

  // Persistencia al salir de primer plano (background o inactive).
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active' && !expired) {
        void saveTrialUsedMs(usedMsRef.current);
      }
    });
    return () => subscription.remove();
  }, [expired]);

  return { expired, remainingMs: remainingMs(usedMs), usedMs };
}
