import { CATALOG } from './exerciseCatalog';
import { exercise, set, times, workout } from './testWorkouts';
import { monthlySummary } from './monthly';
import { fillOf, groupLevel, groupOf, groupShares, GROUPS, levelOf, MUSCLES, muscleShares, RECIPE_NAMES } from './muscles';

describe('the muscle list (requirement 25c, d)', () => {
  it('puts every muscle in exactly one group', () => {
    const inGroups = Object.values(GROUPS).flat();
    expect([...inGroups].sort()).toEqual([...MUSCLES].sort());
    expect(groupOf('Lats')).toBe('Back');
    expect(groupOf('Side delts')).toBe('Shoulders');
    expect(groupOf('Brachialis')).toBe('Arms');
    expect(groupOf('Tibialis')).toBe('Legs');
  });
});

describe('muscleShares (requirement 25g)', () => {
  it('splits a back exercise into the muscles it really trains', () => {
    expect(Object.fromEntries(muscleShares('Lat Pulldown', 'Back'))).toEqual({
      Lats: 1,
      Biceps: 0.5,
      Brachialis: 0.5,
      'Rear delts': 0.5,
    });
    expect(Object.fromEntries(muscleShares('Face Pull', 'Shoulders'))).toEqual({
      'Rear delts': 1,
      'Upper back': 0.5,
      Traps: 0.5,
    });
  });

  it('tells the shoulder heads apart', () => {
    expect(muscleShares('Lateral Raise', 'Shoulders').get('Side delts')).toBe(1);
    expect(muscleShares('Overhead Press', 'Shoulders').get('Front delts')).toBe(1);
    expect(muscleShares('Rear Delt Fly', 'Shoulders').get('Rear delts')).toBe(1);
  });

  it('uses the group the trainer chose when it differs from the catalog', () => {
    expect(Object.fromEntries(muscleShares('Lat Pulldown', 'Biceps'))).toEqual({ Biceps: 1 });
  });

  it('counts an unknown exercise for the usual muscle of its group', () => {
    expect(Object.fromEntries(muscleShares('Cable Thing', 'Back'))).toEqual({ Lats: 1 });
    expect(Object.fromEntries(muscleShares('Something', null))).toEqual({});
  });

  it('knows every strength exercise in the catalog, and no recipe is misspelled', () => {
    for (const entry of CATALOG) {
      if (entry.muscle === 'Cardio') continue;
      const shares = muscleShares(entry.name, entry.muscle);
      expect([entry.name, shares.size > 0]).toEqual([entry.name, true]);
    }
    const names = new Set(CATALOG.map((e) => e.name.toLowerCase()));
    expect(RECIPE_NAMES.filter((name) => !names.has(name))).toEqual([]);
  });
});

describe('levels with per-muscle targets (requirement 25h)', () => {
  it('needs fewer sets for small muscles than big ones', () => {
    expect(levelOf('Side delts', 6)).toBe('growing');
    expect(levelOf('Quads', 6)).toBe('maintaining');
    expect(levelOf('Side delts', 13)).toBe('overtrained');
    expect(levelOf('Quads', 13)).toBe('growing');
    expect(levelOf('Lats', 1)).toBe('neglected');
  });

  it('fills a bar up to the top of "growing well"', () => {
    expect(fillOf('Quads', 10)).toBe(0.5);
    expect(fillOf('Side delts', 30)).toBe(1);
  });

  it('gives a group the middle level of its muscles', () => {
    expect(groupLevel(['growing', 'neglected', 'maintaining'])).toBe('maintaining');
    expect(groupLevel(['growing', 'neglected'])).toBe('neglected');
    expect(groupLevel(['overtrained'])).toBe('overtrained');
  });

  it('counts an exercise once per group', () => {
    const groups = groupShares(muscleShares('Pull-Up', 'Back'));
    expect(groups.get('Back')).toBe(1);
    expect(groups.get('Arms')).toBe(0.5);
  });
});

describe('monthly summary by group and muscle (requirement 25d–f)', () => {
  const NOW = new Date('2026-12-05T12:00:00');
  const november = [1, 4, 8, 11, 15, 18, 22, 25].map((day) =>
    workout(`2026-11-${String(day).padStart(2, '0')}`, [
      exercise('Lat Pulldown', 'Back', times(4, () => set(60, 10))),
      exercise('Lateral Raise', 'Shoulders', times(3, () => set(8, 12))),
    ]),
  );
  const summary = monthlySummary('2026-11', november, [], NOW);
  const muscle = (name: string) => summary.muscles.find((m) => m.muscle === name)!;
  const group = (name: string) => summary.groups.find((g) => g.group === name)!;

  it('counts each muscle on its own', () => {
    expect(muscle('Lats').sets).toBe(32);
    expect(muscle('Rear delts').sets).toBe(16);
    expect(muscle('Side delts').sets).toBe(24);
    expect(muscle('Traps').sets).toBe(0);
    // 24 sets over 4.3 weeks is about 5.6 a week: just under the 6 a small muscle needs to grow.
    expect(muscle('Side delts').level).toBe('maintaining');
  });

  it('rolls the muscles up into six groups, each exercise counted once', () => {
    expect(summary.groups.map((g) => g.group)).toEqual(['Back', 'Shoulders', 'Chest', 'Arms', 'Core', 'Legs']);
    expect(group('Back').sets).toBe(32);
    // Lateral raises (24) and half of the pulldowns for the rear delts (16).
    expect(group('Shoulders').sets).toBe(40);
    expect(group('Shoulders').muscles.map((m) => m.muscle)).toEqual(['Front delts', 'Side delts', 'Rear delts']);
  });

  it('keeps the most worked and the advice at group level', () => {
    expect(summary.mostWorked[0]).toBe('Shoulders');
    expect(summary.focus[0]).toMatch(/^Legs are neglected/);
  });
});
