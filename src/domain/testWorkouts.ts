// Small builders for tests: logged sets, exercises and finished workouts.

import { kindFor } from './equipment';
import type { LoggedExercise, LoggedSet } from './exerciseLog';
import type { TrainingWorkout } from './training';

let ids = 0;

export const set = (weight: number | null, reps: number | null, durationS?: number): LoggedSet => ({
  id: `s${++ids}`,
  weight,
  unit: weight === null ? null : 'kg',
  reps,
  toFailure: false,
  ...(durationS !== undefined && { durationS }),
  startedAt: null,
  endedAt: null,
});

export function exercise(name: string, muscle: string | null, sets: LoggedSet[]): LoggedExercise {
  const kind = kindFor(name);
  return {
    id: `e${++ids}`,
    workoutId: 'w',
    name,
    technique: null,
    supersetGroup: null,
    spokenText: null,
    muscle,
    createdAt: '',
    finishedAt: '',
    equipment: kind.equipment,
    measure: kind.measure,
    barKg: kind.barKg,
    sets,
  };
}

export const workout = (date: string, exercises: LoggedExercise[]): TrainingWorkout => ({
  id: `w${++ids}`,
  startedAt: new Date(`${date}T18:00:00`).toISOString(),
  endedAt: new Date(`${date}T19:00:00`).toISOString(),
  title: null,
  exercises,
});

export const times = (n: number, make: () => LoggedSet) => Array.from({ length: n }, make);
