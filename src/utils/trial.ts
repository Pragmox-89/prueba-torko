/** Motor del período de prueba: 1 hora real de uso con la app en primer plano. */

import AsyncStorage from '@react-native-async-storage/async-storage';

/** Límite total de la demo: 1 hora real de uso. */
export const TRIAL_LIMIT_MS = 60 * 60 * 1000;

/** Clave de AsyncStorage con los milisegundos ya consumidos. */
export const TRIAL_USED_MS_KEY = 'prueba-torko:trial:usedMs';

/** Clave de AsyncStorage que marca el bloqueo permanente. */
export const TRIAL_EXPIRED_KEY = 'prueba-torko:trial:expired';

const EXPIRED_FLAG = '1';

/** Lógica pura: ¿se agotó el tiempo de prueba? */
export function isTrialExpired(usedMs: number): boolean {
  return usedMs >= TRIAL_LIMIT_MS;
}

/** Lógica pura: milisegundos que quedan; nunca negativos. */
export function remainingMs(usedMs: number): number {
  return Math.max(0, TRIAL_LIMIT_MS - usedMs);
}

/** Única puerta de entrada de valores: convierte cualquier número en un uso válido. */
function normalizeUsedMs(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return value;
}

/** Lee el uso acumulado; si falta o está corrupto, empieza en 0. */
export async function loadTrialUsedMs(): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(TRIAL_USED_MS_KEY);
    if (raw === null) return 0;
    return normalizeUsedMs(Number(raw));
  } catch {
    // Almacenamiento no disponible: la demo no debe crashear por esto.
    return 0;
  }
}

/** Guarda el uso acumulado de forma tolerante a fallos. */
export async function saveTrialUsedMs(ms: number): Promise<void> {
  try {
    await AsyncStorage.setItem(TRIAL_USED_MS_KEY, String(normalizeUsedMs(ms)));
  } catch {
    // Si falla, el próximo guardado lo reintenta; no rompemos la app.
  }
}

/** Marca el bloqueo permanente; escribir el mismo valor dos veces no cambia nada. */
export async function markTrialExpired(): Promise<void> {
  try {
    await AsyncStorage.setItem(TRIAL_EXPIRED_KEY, EXPIRED_FLAG);
  } catch {
    // Sin almacenamiento no se puede persistir la marca.
  }
}

/** true solo si la marca guardada es exactamente '1'. */
export async function loadTrialExpired(): Promise<boolean> {
  try {
    const raw = await AsyncStorage.getItem(TRIAL_EXPIRED_KEY);
    return raw === EXPIRED_FLAG;
  } catch {
    // Almacenamiento no disponible: se asume que la prueba sigue viva.
    return false;
  }
}
