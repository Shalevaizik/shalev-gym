// The rest the trainer wants for each exercise, remembered on this phone after they change it with
// −15 s / +15 s. Kept in the app's small key-value store (expo-sqlite's localStorage), not synced:
// it is a preference, not workout data. Any failure just falls back to the default.

import { DEFAULT_REST_S } from '@/domain/rest';

const key = (exerciseName: string) => `rest:${exerciseName.trim().toLowerCase()}`;

function store(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function restFor(exerciseName: string): number {
  try {
    const saved = Number(store()?.getItem(key(exerciseName)));
    return Number.isFinite(saved) && saved > 0 ? saved : DEFAULT_REST_S;
  } catch {
    return DEFAULT_REST_S;
  }
}

export function saveRestFor(exerciseName: string, seconds: number): void {
  try {
    store()?.setItem(key(exerciseName), String(seconds));
  } catch {
    // Not saved: the next rest for this exercise starts from the default again.
  }
}
