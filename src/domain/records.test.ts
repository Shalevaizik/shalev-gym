import { beats, bestRepsAt, recordSets, recordsOf } from './records';
import { exercise, set, times, workout } from './testWorkouts';

describe('personal records', () => {
  const past = [
    workout('2026-11-02', [exercise('Bench Press', 'Chest', [set(25, 12), set(30, 6), set(25, 10)])]),
    workout('2026-11-20', [exercise('Bench Press', 'Chest', [set(27.5, 8), set(27.5, 8)])]),
    workout('2026-11-21', [exercise('Plank', 'Core', [set(null, null, 60), set(null, null, 75)])]),
  ];

  it('finds the weight PR (heaviest load) and the reps PR at each load', () => {
    const records = recordsOf('bench press', past);
    // 30 a side on a 20 kg bar: 80 kg.
    expect(records.weight?.loadKg).toBe(80);
    expect(records.weight?.set.weight).toBe(30);
    expect(bestRepsAt(records, 70)).toBe(12);
    expect(bestRepsAt(records, 75)).toBe(8);
  });

  it('remembers last time: the top set and its date', () => {
    const records = recordsOf('Bench Press', past);
    expect(records.last?.set.weight).toBe(27.5);
    expect(records.last?.set.reps).toBe(8);
    expect(records.last?.date).toBe(past[1].startedAt);
  });

  it('knows a new weight PR and a new reps PR', () => {
    const records = recordsOf('Bench Press', past);
    const today = exercise('Bench Press', 'Chest', []);
    expect(beats(records, today, set(32.5, 3))).toBe('weight');
    expect(beats(records, today, set(25, 13))).toBe('reps');
    expect(beats(records, today, set(25, 12))).toBeNull();
    // More reps at a weight never done before isn't a record yet (nothing to beat at that weight).
    expect(beats(records, today, set(22.5, 15))).toBeNull();
  });

  it('compares time for timed exercises', () => {
    const records = recordsOf('Plank', past);
    expect(records.seconds).toBe(75);
    expect(beats(records, exercise('Plank', 'Core', []), set(null, null, 80))).toBe('time');
  });

  it('marks each record set of a workout against the sets before it too', () => {
    const today = exercise('Bench Press', 'Chest', [set(30, 7), set(32.5, 5), set(32.5, 4)]);
    const found = recordSets(today, past);
    expect([...found.values()]).toEqual(['reps', 'weight']);
  });

  it('has no records the first time', () => {
    const first = exercise('Hip Thrust', 'Glutes', times(3, () => set(60, 10)));
    expect(recordSets(first, past).size).toBe(0);
    expect(recordsOf('Hip Thrust', past).last).toBeNull();
  });
});
