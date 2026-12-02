import { daysSince, readyDay, recoveryHours, recoveryOf } from './recovery';
import { exercise, set, times } from './testWorkouts';
import type { TrainingWorkout } from './training';

const finished = (end: string, exercises: TrainingWorkout['exercises']): TrainingWorkout => ({
  id: end,
  startedAt: new Date(new Date(end).getTime() - 3_600_000).toISOString(),
  endedAt: new Date(end).toISOString(),
  title: null,
  exercises,
});

// Friday 27 November 2026, 9:00.
const NOW = new Date('2026-11-27T09:00:00');

describe('recoveryOf', () => {
  const pull = finished('2026-11-26T19:00:00', [exercise('Lat Pulldown', 'Back', times(4, () => set(60, 10)))]);
  const legs = finished('2026-11-23T19:00:00', [exercise('Squat', 'Quads', times(4, () => set(60, 8)))]);
  const push = finished('2026-11-25T19:00:00', [exercise('Bench Press', 'Chest', times(4, () => set(30, 8)))]);
  const recovery = recoveryOf([legs, push, pull], NOW);
  const muscle = (name: string) => recovery.muscles.find((m) => m.muscle === name)!;
  const group = (name: string) => recovery.groups.find((g) => g.group === name)!;

  it('marks muscles worked last night as just trained, with when they are ready', () => {
    expect(muscle('Lats').state).toBe('tired');
    expect(muscle('Lats').readyAt).toEqual(new Date('2026-11-29T19:00:00'));
    // Biceps helped on 4 sets: two sets' worth, enough to count.
    expect(muscle('Biceps').state).toBe('tired');
  });

  it('marks muscles from two days ago as recovering, and older ones as fresh', () => {
    // Bench press ended 38 hours ago: past half of the chest's 72 hours.
    expect(muscle('Chest').state).toBe('recovering');
    expect(muscle('Quads').state).toBe('fresh');
    expect(muscle('Calves').state).toBe('fresh');
    expect(muscle('Calves').lastTrained).toBeNull();
  });

  it('gives each group the state of its middle muscle', () => {
    expect(group('Legs').state).toBe('fresh');
    expect(group('Chest').state).toBe('recovering');
    expect(group('Core').state).toBe('fresh');
  });

  it('knows when the last workout was', () => {
    expect(recovery.lastWorkout).toEqual(new Date('2026-11-26T19:00:00'));
    expect(recoveryOf([], NOW).lastWorkout).toBeNull();
  });

  it('ignores a single helper set and workouts still running', () => {
    const light = finished('2026-11-26T19:00:00', [exercise('Lat Pulldown', 'Back', [set(60, 10)])]);
    expect(recoveryOf([light], NOW).muscles.find((m) => m.muscle === 'Biceps')!.state).toBe('fresh');
    const running = { ...pull, endedAt: null };
    expect(recoveryOf([running], NOW).muscles.find((m) => m.muscle === 'Lats')!.state).toBe('fresh');
  });
});

describe('helpers', () => {
  it('gives big muscles longer to recover', () => {
    expect(recoveryHours('Quads')).toBe(72);
    expect(recoveryHours('Side delts')).toBe(48);
  });

  it('names the day a muscle is ready', () => {
    expect(readyDay(new Date('2026-11-27T20:00:00'), NOW)).toBe('today');
    expect(readyDay(new Date('2026-11-28T08:00:00'), NOW)).toBe('tomorrow');
    expect(readyDay(new Date('2026-11-29T19:00:00'), NOW)).toBe(0);
  });

  it('counts days since the last workout', () => {
    expect(daysSince(new Date('2026-11-26T19:00:00'), NOW)).toBe(1);
    expect(daysSince(new Date('2026-11-27T07:00:00'), NOW)).toBe(0);
  });
});
