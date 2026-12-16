// Personal records for an exercise (IDEAS 2026-12-01, chosen for 1.4.0: option B with "Last time").
// Shown on the workout screen as a PR tile at the end of the set row, with a "Last time" line under
// the exercise name, and marked in the session log and summaries.
//
// Two kinds of record (Shalev, 2026-12-01):
// - Weight PR: the heaviest load ever lifted on the exercise, at any reps (the load counts the bar,
//   both sides and both dumbbells, like Analyse → Progress).
// - Reps PR: the most reps ever done at a given load. Beating it at a lighter load is a record too.
// Timed exercises (a plank) compare the longest time; bodyweight sets without a load compare reps.

import { saidKgFor } from './equipment';
import { kindOf, toLb, type LoggedExercise, type LoggedSet } from './exerciseLog';
import { setLoadKg, type TrainingWorkout } from './training';

export type RecordKind = 'weight' | 'reps' | 'time';

export type ExerciseRecords = {
  // The heaviest set, as logged (its weight as said, e.g. 30 a side), and its load in kg.
  weight: { set: LoggedSet; loadKg: number } | null;
  // The most reps at each load (kg, rounded to 0.5), and for sets without a load.
  repsAt: Map<number, number>;
  repsNoLoad: number | null;
  // The longest hold or session, in seconds.
  seconds: number | null;
  // The last time the exercise was done: its top set, its load in kg and when.
  last: { set: LoggedSet; loadKg: number | null; date: string } | null;
};

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const loadKey = (kg: number) => Math.round(kg * 2) / 2;

export function emptyRecords(): ExerciseRecords {
  return { weight: null, repsAt: new Map(), repsNoLoad: null, seconds: null, last: null };
}

// Adds one exercise's sets to the records (in place).
function add(records: ExerciseRecords, exercise: LoggedExercise, sets: LoggedSet[]) {
  for (const set of sets) {
    if (set.durationS != null) {
      records.seconds = Math.max(records.seconds ?? 0, set.durationS);
      continue;
    }
    const load = setLoadKg(set, exercise, null);
    // The heaviest load; at the same load, the set with the most reps, so the tile reads "70 ×12"
    // and not the first time 70 was reached ("70 ×8") (BUGS.md, 2026-12-16).
    if (
      load !== null &&
      (!records.weight ||
        load > records.weight.loadKg ||
        (loadKey(load) === loadKey(records.weight.loadKg) && (set.reps ?? 0) > (records.weight.set.reps ?? 0)))
    )
      records.weight = { set, loadKg: load };
    if (set.reps === null) continue;
    if (load === null) records.repsNoLoad = Math.max(records.repsNoLoad ?? 0, set.reps);
    else records.repsAt.set(loadKey(load), Math.max(records.repsAt.get(loadKey(load)) ?? 0, set.reps));
  }
}

// The top set of one exercise: the heaviest, then the most reps; the longest for timed ones.
function topSet(exercise: LoggedExercise): LoggedSet | null {
  let best: { set: LoggedSet; score: [number, number] } | null = null;
  for (const set of exercise.sets) {
    if (set.drop) continue;
    const score: [number, number] =
      set.durationS != null ? [set.durationS, 0] : [setLoadKg(set, exercise, null) ?? 0, set.reps ?? 0];
    if (!best || score[0] > best.score[0] || (score[0] === best.score[0] && score[1] > best.score[1])) best = { set, score };
  }
  return best?.set ?? null;
}

// The records from finished workouts before this one.
export function recordsOf(name: string, past: TrainingWorkout[]): ExerciseRecords {
  const records = emptyRecords();
  const done = past
    .filter((w) => w.endedAt !== null)
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt));
  for (const workout of done) {
    for (const exercise of workout.exercises) {
      if (!sameName(exercise.name, name) || exercise.sets.length === 0) continue;
      add(records, exercise, exercise.sets);
      const top = topSet(exercise);
      if (top) records.last = { set: top, loadKg: setLoadKg(top, exercise, null), date: workout.startedAt };
    }
  }
  return records;
}

// A past set's weight as it would be said on this exercise today, from its load. A set logged with
// other equipment then (an old 1.3.0 set whose "60" was the total, now dumbbells per hand) reads
// "30", not "60" (BUGS.md, 2026-12-07). With the same equipment it is the weight as said.
export function weightAsSaid(set: LoggedSet, loadKg: number | null, exercise: LoggedExercise): number | null {
  if (set.weight === null || loadKg === null) return set.weight;
  const kg = saidKgFor(loadKg, kindOf(exercise));
  if (kg === null) return set.weight;
  return set.unit === 'lb' ? toLb(kg, 'kg') : kg;
}

// The most reps done before at this load (null if never done at this load).
export function bestRepsAt(records: ExerciseRecords, loadKg: number | null): number | null {
  if (loadKg === null) return records.repsNoLoad;
  return records.repsAt.get(loadKey(loadKg)) ?? null;
}

// Whether a set beats the records: heavier than ever, more reps than ever at its load, or longer.
// A first time is no record: there is nothing to beat yet.
export function beats(records: ExerciseRecords, exercise: LoggedExercise, set: LoggedSet): RecordKind | null {
  const hasHistory = records.weight !== null || records.repsAt.size > 0 || records.repsNoLoad !== null || records.seconds !== null;
  if (!hasHistory) return null;
  if (set.durationS != null) return records.seconds !== null && set.durationS > records.seconds ? 'time' : null;
  const load = setLoadKg(set, exercise, null);
  if (load !== null && records.weight && load > records.weight.loadKg) return 'weight';
  if (set.reps === null) return null;
  const before = bestRepsAt(records, load);
  return before !== null && set.reps > before ? 'reps' : null;
}

// Which of today's sets broke a record, each checked against the history and the sets before it.
export function recordSets(exercise: LoggedExercise, past: TrainingWorkout[]): Map<string, RecordKind> {
  const records = recordsOf(exercise.name, past);
  const found = new Map<string, RecordKind>();
  for (const set of exercise.sets) {
    const kind = beats(records, exercise, set);
    if (kind) found.set(set.id, kind);
    add(records, exercise, [set]);
  }
  return found;
}
