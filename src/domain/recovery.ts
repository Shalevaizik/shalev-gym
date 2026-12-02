// The recovery view (1.4.0, IDEAS "a recovery view"): how recently each muscle was trained, so the
// trainer sees which muscles are ready before choosing today's workout. Fits "flexibility first":
// it informs, it never blocks.

import { muscleOf } from './exerciseCatalog';
import { GROUP_NAMES, GROUPS, MUSCLES, muscleShares, TARGETS, type DetailMuscle, type MuscleGroup } from './muscles';
import { sessionMuscleSets } from './session';
import type { TrainingWorkout } from './training';

export type RecoveryState = 'fresh' | 'recovering' | 'tired';

export type MuscleRecovery = {
  muscle: DetailMuscle;
  state: RecoveryState;
  // When it was last really worked, and when it's ready again (null if fresh or never trained).
  lastTrained: Date | null;
  readyAt: Date | null;
};

export type GroupRecovery = { group: MuscleGroup; state: RecoveryState; muscles: MuscleRecovery[]; readyAt: Date | null };

export type Recovery = {
  muscles: MuscleRecovery[];
  groups: GroupRecovery[];
  // When the last finished workout ended, or null if there is none.
  lastWorkout: Date | null;
};

// A muscle counts as trained in a workout from two sets' worth of work (helpers count half), so a
// single helper set doesn't mark it as tired.
const ENOUGH_SETS = 2;
const HOUR = 3_600_000;

// Big muscles take about three days to recover from hard work, smaller ones about two. For the first
// half of that time a muscle is "just trained" (tired), then "recovering", then fresh.
export function recoveryHours(muscle: DetailMuscle): number {
  return TARGETS[muscle].grow >= 10 ? 72 : 48;
}

export function recoveryOf(workouts: TrainingWorkout[], now: Date): Recovery {
  const last = new Map<DetailMuscle, Date>();
  let lastWorkout: Date | null = null;
  for (const workout of workouts) {
    if (workout.endedAt === null) continue;
    const ended = new Date(workout.endedAt);
    if (ended > now) continue;
    const work = new Map<DetailMuscle, number>();
    for (const exercise of workout.exercises) {
      if (exercise.sets.length === 0) continue;
      for (const [muscle, share] of muscleShares(exercise.name, exercise.muscle ?? muscleOf(exercise.name))) {
        work.set(muscle, (work.get(muscle) ?? 0) + exercise.sets.length * share);
      }
      if (exercise.session) {
        for (const [muscle, sets] of sessionMuscleSets(exercise.session)) work.set(muscle, (work.get(muscle) ?? 0) + sets);
      }
    }
    if (work.size > 0 && (!lastWorkout || ended > lastWorkout)) lastWorkout = ended;
    for (const [muscle, sets] of work) {
      if (sets < ENOUGH_SETS) continue;
      const before = last.get(muscle);
      if (!before || ended > before) last.set(muscle, ended);
    }
  }

  const muscles: MuscleRecovery[] = MUSCLES.map((muscle) => {
    const trained = last.get(muscle) ?? null;
    if (!trained) return { muscle, state: 'fresh', lastTrained: null, readyAt: null };
    const hours = recoveryHours(muscle);
    const elapsed = (now.getTime() - trained.getTime()) / HOUR;
    const state: RecoveryState = elapsed < hours / 2 ? 'tired' : elapsed < hours ? 'recovering' : 'fresh';
    return { muscle, state, lastTrained: trained, readyAt: state === 'fresh' ? null : new Date(trained.getTime() + hours * HOUR) };
  });

  // A group is fresh when most of its muscles are; it shows the state of its middle muscle.
  const ORDER: RecoveryState[] = ['tired', 'recovering', 'fresh'];
  const groups: GroupRecovery[] = GROUP_NAMES.map((group) => {
    const members = muscles.filter((m) => (GROUPS[group] as readonly DetailMuscle[]).includes(m.muscle));
    const sorted = [...members].sort((a, b) => ORDER.indexOf(a.state) - ORDER.indexOf(b.state));
    const state = sorted[Math.floor((sorted.length - 1) / 2)].state;
    const waits = members.map((m) => m.readyAt).filter((d): d is Date => d !== null);
    const readyAt = state === 'fresh' || waits.length === 0 ? null : new Date(Math.max(...waits.map((d) => d.getTime())));
    return { group, state, muscles: members, readyAt };
  });

  return { muscles, groups, lastWorkout };
}

// "today", "tomorrow" or the weekday, for "ready again …".
export function readyDay(readyAt: Date, now: Date): 'today' | 'tomorrow' | number {
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((day(readyAt) - day(now)) / (24 * HOUR));
  if (days <= 0) return 'today';
  if (days === 1) return 'tomorrow';
  return readyAt.getDay();
}

// Whole days since the last workout: 0 (today), 1 (yesterday)…
export function daysSince(date: Date, now: Date): number {
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return Math.max(0, Math.round((day(now) - day(date)) / (24 * HOUR)));
}
