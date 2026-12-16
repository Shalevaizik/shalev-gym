import { beats, bestRepsAt, recordSets, recordsOf, weightAsSaid } from './records';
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

  it('keeps the most reps at the top weight for the PR tile', () => {
    // Seated Cable Row: 70 ×8 first, 70 ×12 later. The tile should read 70 ×12 (BUGS.md, 2026-12-16).
    const rows = [
      workout('2026-11-20', [exercise('Seated Cable Row', 'Back', [set(70, 8)])]),
      workout('2026-12-04', [exercise('Seated Cable Row', 'Back', [set(50, 12), set(70, 12)])]),
    ];
    const records = recordsOf('Seated Cable Row', rows);
    expect(records.weight?.set.weight).toBe(70);
    expect(records.weight?.set.reps).toBe(12);
    // 70 ×12 again only ties: no new PR; 70 ×13 is a reps PR.
    const today = exercise('Seated Cable Row', 'Back', []);
    expect(beats(records, today, set(70, 12))).toBeNull();
    expect(beats(records, today, set(70, 13))).toBe('reps');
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

  // BUGS.md, 2026-12-07: a 1.3.0 set (no equipment, "60" meant the total) showed as "60" per hand
  // once the exercise was dumbbells.
  it('shows an old set in today\'s terms: 60 kg total is 30 per hand with dumbbells', () => {
    const old = { ...exercise('Incline Bench Press', 'Chest', [set(60, 10), set(60, 12)]), equipment: null };
    const records = recordsOf('Incline Bench Press', [workout('2026-11-13', [old])]);
    expect(records.weight?.loadKg).toBe(60);
    const today = { ...exercise('Incline Bench Press', 'Chest', []), equipment: 'dumbbells' as const, barKg: null };
    expect(weightAsSaid(records.weight!.set, records.weight!.loadKg, today)).toBe(30);
    expect(weightAsSaid(records.last!.set, records.last!.loadKg, today)).toBe(30);
    // 30 per hand today is the same load as the old 60 total: no new weight PR.
    expect(beats(records, today, set(30, 8))).toBeNull();
    expect(beats(records, today, set(32.5, 8))).toBe('weight');
  });

  it('keeps the weight as said when the equipment is the same', () => {
    const records = recordsOf('Bench Press', past);
    expect(weightAsSaid(records.weight!.set, records.weight!.loadKg, exercise('Bench Press', 'Chest', []))).toBe(30);
  });
});
