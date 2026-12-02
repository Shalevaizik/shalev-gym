// The start screen's week (1.4.0, design D): the weekly ring and the strip of days, Sunday to
// Saturday as the week runs in Israel. Trained days show the workout's type, past days without a
// workout are rest days, and today stands out.

import type { LoggedExercise } from './exerciseLog';
import { withoutCardio } from './workoutTitle';

// The weekly ring (Shalev, 2026-12-02): the outer ring fills one seventh per workout this week, and
// the inner ring splits the week's training time between weights and cardio.
export const RING_DAYS = 7;

export type WeekWorkout = { startedAt: string; title: string; sets: number; weightsMin?: number; cardioMin?: number };

export type WeekDay = {
  date: Date;
  // "Sun", "Mon"…
  name: string;
  isToday: boolean;
  // trained: a workout that day; rest: a past day without one; open: today or later, nothing yet.
  state: 'trained' | 'rest' | 'open';
  // The first workout's type in a word: "Push", "Legs", "Cardio".
  type: string | null;
};

export type Week = { days: WeekDay[]; workouts: number; sets: number; restDays: number; weightsMin: number; cardioMin: number };

// A workout's training time, split into weights and cardio. Cardio is the time of its cardio and
// HIIT/CrossFit sessions (they count as cardio); weights is the rest of the workout, from its start
// to its last set, so a cardio warm-up followed by lifting splits truly (e.g. 20 and 50 minutes).
export function trainingMinutes(workout: { startedAt: string; endedAt: string | null; exercises: LoggedExercise[] }): {
  weights: number;
  cardio: number;
} {
  const isCardio = (e: LoggedExercise) => e.equipment === 'cardio' || !!e.session;
  let cardioS = 0;
  let weightSets = 0;
  let lastSet: string | null = null;
  for (const exercise of workout.exercises) {
    for (const set of exercise.sets) {
      if (isCardio(exercise)) cardioS += set.durationS ?? 0;
      else weightSets++;
      if (set.endedAt && (!lastSet || set.endedAt > lastSet)) lastSet = set.endedAt;
    }
  }
  let weightsS = 0;
  if (weightSets > 0) {
    const end = lastSet ?? workout.endedAt;
    // From the start to the last set, at most four hours (a workout left open isn't training).
    const spanS = end ? Math.min(4 * 3600, Math.max(0, (new Date(end).getTime() - new Date(workout.startedAt).getTime()) / 1000)) : 0;
    weightsS = spanS - cardioS;
    // Without set times, about two and a half minutes a set (the set and its rest).
    if (weightsS <= 0) weightsS = weightSets * 150;
  }
  return { weights: Math.round(weightsS / 60), cardio: Math.round(cardioS / 60) };
}

const NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

// "Push · Chest & Triceps" → "Push", "Legs + Cardio" → "Legs", "Upper Body" → "Upper", "Back & Biceps" → "Back".
export function shortType(title: string): string {
  const main = withoutCardio(title).split(' · ')[0].split(/ & |, /)[0].trim();
  if (main === 'Workout') return 'Done';
  return main.split(' ')[0];
}

export function weekOf(workouts: WeekWorkout[], now: Date): Week {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
  const byDay = new Map<string, WeekWorkout[]>();
  for (const workout of workouts) {
    const key = dayKey(new Date(workout.startedAt));
    byDay.set(key, [...(byDay.get(key) ?? []), workout]);
  }
  const today = dayKey(now);
  let count = 0;
  let sets = 0;
  let restDays = 0;
  let weightsMin = 0;
  let cardioMin = 0;
  const days = NAMES.map((name, index) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
    const key = dayKey(date);
    const done = (byDay.get(key) ?? []).sort((a, b) => a.startedAt.localeCompare(b.startedAt));
    const isToday = key === today;
    count += done.length;
    sets += done.reduce((n, w) => n + w.sets, 0);
    weightsMin += done.reduce((n, w) => n + (w.weightsMin ?? 0), 0);
    cardioMin += done.reduce((n, w) => n + (w.cardioMin ?? 0), 0);
    const past = date < new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const state: WeekDay['state'] = done.length > 0 ? 'trained' : past ? 'rest' : 'open';
    if (state === 'rest') restDays++;
    return { date, name, isToday, state, type: done[0] ? shortType(done[0].title) : null };
  });
  return { days, workouts: count, sets, restDays, weightsMin, cardioMin };
}
