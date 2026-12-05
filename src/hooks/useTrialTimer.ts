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
/** Delta máximo por tick: evita contar tiempo suspendido o saltos de reloj. */
const MAX_DELTA_MS = TICK_MS * 10;

export interface TrialTimerState {
  /** true cuando la persistencia inicial terminó de leer. */
  hydrated: boolean;
  expired: boolean;
  remainingMs: number;
  usedMs: number;
}

export function useTrialTimer(): TrialTimerState {
  const [hydrated, setHydrated] = useState(false);
  const [expired, setExpired] = useState(false);
  const [usedMs, setUsedMs] = useState(0);

  // El acumulador y el último tick viven en refs: contar no debe depender de rerenders.
  const usedMsRef = useRef(0);
  const lastTickRef = useRef(Date.now());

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
      lastTickRef.current = Date.now();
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

    lastTickRef.current = Date.now();
    let ticksSinceSave = 0;

    const intervalId = setInterval(() => {
      const now = Date.now();
      const delta = now - lastTickRef.current;
      lastTickRef.current = now;
      // El tiempo corre únicamente en primer plano.
      if (AppState.currentState !== 'active') return;

      // Clamp: jamás negativo (reloj atrasado) ni el salto tras suspender el proceso.
      const counted = Math.max(0, Math.min(delta, MAX_DELTA_MS));
      usedMsRef.current += counted;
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

  // Reanudar el conteo al volver a primer plano y persistir al salir de él.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        // P1 fix: el tiempo en background no se cuenta; el tick retoma desde ahora.
        lastTickRef.current = Date.now();
        return;
      }
      if (!expired) {
        void saveTrialUsedMs(usedMsRef.current);
      }
    });
    return () => subscription.remove();
  }, [expired]);

  return { hydrated, expired, remainingMs: remainingMs(usedMs), usedMs };
}
