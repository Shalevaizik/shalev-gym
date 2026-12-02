// Which muscles an exercise trains, and how they roll up into what the trainer sees (requirements
// 19c and 25). The app counts about twenty muscles on its own (25c); everything shown first stays at
// six groups (25a, d), with the muscles one tap away. A set counts fully for the exercise's main
// muscle and half for each helper muscle.

import { muscleOf, type Muscle } from './exerciseCatalog';

// Requirement 25c: the muscles the app tracks.
export const MUSCLES = [
  'Traps',
  'Lats',
  'Upper back',
  'Lower back',
  'Front delts',
  'Side delts',
  'Rear delts',
  'Chest',
  'Biceps',
  'Brachialis',
  'Triceps',
  'Forearms',
  'Abs',
  'Obliques',
  'Glutes',
  'Quads',
  'Hamstrings',
  'Adductors',
  'Calves',
  'Tibialis',
] as const;
export type DetailMuscle = (typeof MUSCLES)[number];

// Requirement 25d: the groups the trainer sees, and the muscles in each.
export const GROUPS = {
  Back: ['Traps', 'Lats', 'Upper back', 'Lower back'],
  Shoulders: ['Front delts', 'Side delts', 'Rear delts'],
  Chest: ['Chest'],
  Arms: ['Biceps', 'Brachialis', 'Triceps', 'Forearms'],
  Core: ['Abs', 'Obliques'],
  Legs: ['Glutes', 'Quads', 'Hamstrings', 'Adductors', 'Calves', 'Tibialis'],
} as const satisfies Record<string, readonly DetailMuscle[]>;
export type MuscleGroup = keyof typeof GROUPS;
export const GROUP_NAMES = Object.keys(GROUPS) as MuscleGroup[];

export const groupOf = (muscle: DetailMuscle): MuscleGroup =>
  GROUP_NAMES.find((group) => (GROUPS[group] as readonly DetailMuscle[]).includes(muscle))!;

// Each catalog exercise's main muscle and helper muscles (requirement 25g), by lowercase name.
type Recipe = [main: DetailMuscle, helpers?: DetailMuscle[]];
const PRESS: DetailMuscle[] = ['Triceps', 'Front delts'];
const CURL: DetailMuscle[] = ['Brachialis', 'Forearms'];
const ROW: DetailMuscle[] = ['Lats', 'Rear delts', 'Biceps'];
const OVERHEAD: DetailMuscle[] = ['Triceps', 'Side delts'];
const CLEAN: DetailMuscle[] = ['Hamstrings', 'Quads', 'Traps', 'Upper back'];
const JUMP: DetailMuscle[] = ['Glutes', 'Calves'];

const RECIPES: Record<string, Recipe> = {
  // Chest
  'bench press': ['Chest', PRESS],
  'dumbbell bench press': ['Chest', PRESS],
  'incline bench press': ['Chest', ['Front delts', 'Triceps']],
  'incline dumbbell press': ['Chest', ['Front delts', 'Triceps']],
  'decline bench press': ['Chest', ['Triceps']],
  'chest press machine': ['Chest', PRESS],
  'push-up': ['Chest', [...PRESS, 'Abs']],
  dips: ['Chest', PRESS],
  'ring dip': ['Chest', PRESS],
  'cable fly': ['Chest', ['Front delts']],
  'dumbbell fly': ['Chest', ['Front delts']],
  'pec deck': ['Chest', ['Front delts']],
  // Back
  'pull-up': ['Lats', ['Biceps', 'Brachialis', 'Upper back', 'Forearms']],
  'chin-up': ['Lats', ['Biceps', 'Brachialis', 'Forearms']],
  'kipping pull-up': ['Lats', ['Biceps', 'Upper back']],
  'chest-to-bar pull-up': ['Lats', ['Biceps', 'Upper back']],
  'muscle-up': ['Lats', ['Triceps', 'Chest', 'Biceps']],
  'lat pulldown': ['Lats', ['Biceps', 'Brachialis', 'Rear delts']],
  'close grip lat pulldown': ['Lats', ['Biceps', 'Brachialis']],
  'straight arm pulldown': ['Lats', ['Triceps']],
  'barbell row': ['Upper back', [...ROW, 'Lower back']],
  'dumbbell row': ['Lats', ['Upper back', 'Rear delts', 'Biceps']],
  'seated cable row': ['Upper back', ROW],
  't-bar row': ['Upper back', ROW],
  'machine row': ['Upper back', ROW],
  'renegade row': ['Lats', ['Upper back', 'Abs']],
  'ring row': ['Upper back', ['Biceps', 'Rear delts']],
  'rope climb': ['Lats', ['Biceps', 'Forearms']],
  deadlift: ['Lower back', ['Glutes', 'Hamstrings', 'Traps', 'Forearms']],
  'back extension': ['Lower back', ['Glutes', 'Hamstrings']],
  shrugs: ['Traps', ['Forearms']],
  // Shoulders
  'overhead press': ['Front delts', OVERHEAD],
  'dumbbell shoulder press': ['Front delts', OVERHEAD],
  'arnold press': ['Front delts', OVERHEAD],
  'machine shoulder press': ['Front delts', OVERHEAD],
  'push press': ['Front delts', ['Triceps', 'Quads']],
  'push jerk': ['Front delts', ['Triceps', 'Quads']],
  'shoulder to overhead': ['Front delts', ['Triceps', 'Quads']],
  'handstand push-up': ['Front delts', ['Triceps']],
  'handstand walk': ['Front delts', ['Abs']],
  'lateral raise': ['Side delts'],
  'cable lateral raise': ['Side delts'],
  'front raise': ['Front delts'],
  'rear delt fly': ['Rear delts', ['Upper back']],
  'face pull': ['Rear delts', ['Upper back', 'Traps']],
  'upright row': ['Side delts', ['Traps', 'Biceps']],
  'battle ropes': ['Front delts', ['Abs', 'Forearms']],
  // Arms
  'barbell curl': ['Biceps', CURL],
  'dumbbell curl': ['Biceps', CURL],
  'cable curl': ['Biceps', CURL],
  'concentration curl': ['Biceps', CURL],
  'ez bar curl': ['Biceps', CURL],
  'incline dumbbell curl': ['Biceps', CURL],
  'preacher curl': ['Biceps', CURL],
  'hammer curl': ['Brachialis', ['Biceps', 'Forearms']],
  'cable pushdown': ['Triceps'],
  'overhead tricep extension': ['Triceps'],
  'skull crusher': ['Triceps'],
  'tricep kickback': ['Triceps'],
  'close grip bench press': ['Triceps', ['Chest', 'Front delts']],
  'tricep dips': ['Triceps', ['Chest', 'Front delts']],
  'wrist curl': ['Forearms'],
  'dead hang': ['Forearms', ['Lats']],
  // Core
  'hanging leg raise': ['Abs', ['Forearms']],
  'toes-to-bar': ['Abs', ['Forearms', 'Lats']],
  'knees-to-elbows': ['Abs', ['Forearms']],
  plank: ['Abs', ['Obliques']],
  'side plank': ['Obliques', ['Abs']],
  'russian twist': ['Obliques', ['Abs']],
  'mountain climber': ['Abs', ['Front delts']],
  'ab wheel': ['Abs', ['Lats']],
  // Legs
  squat: ['Quads', ['Glutes', 'Adductors', 'Lower back']],
  'front squat': ['Quads', ['Glutes', 'Abs']],
  'overhead squat': ['Quads', ['Glutes', 'Abs', 'Front delts']],
  'leg press': ['Quads', ['Glutes', 'Adductors']],
  'hack squat': ['Quads', ['Glutes']],
  'bulgarian split squat': ['Quads', ['Glutes', 'Adductors']],
  lunges: ['Quads', ['Glutes', 'Adductors']],
  'jumping lunge': ['Quads', ['Glutes']],
  'dumbbell overhead lunge': ['Quads', ['Glutes', 'Front delts']],
  'kettlebell goblet lunge': ['Quads', ['Glutes']],
  'goblet squat': ['Quads', ['Glutes', 'Abs']],
  'air squat': ['Quads', ['Glutes']],
  'jump squat': ['Quads', JUMP],
  'pistol squat': ['Quads', ['Glutes']],
  'step-up': ['Quads', ['Glutes']],
  'box jump': ['Quads', JUMP],
  'box jump-over': ['Quads', JUMP],
  'broad jump': ['Quads', JUMP],
  'tuck jump': ['Quads', JUMP],
  'sled push': ['Quads', JUMP],
  'wall sit': ['Quads'],
  'leg extension': ['Quads'],
  'hip adduction': ['Adductors'],
  'lying leg curl': ['Hamstrings', ['Calves']],
  'seated leg curl': ['Hamstrings'],
  'romanian deadlift': ['Hamstrings', ['Glutes', 'Lower back']],
  'good morning': ['Hamstrings', ['Lower back', 'Glutes']],
  'sled pull': ['Hamstrings', ['Glutes']],
  'hip thrust': ['Glutes', ['Hamstrings']],
  'cable kickback': ['Glutes'],
  'hip abduction': ['Glutes'],
  'skater jump': ['Glutes', ['Quads', 'Adductors']],
  'standing calf raise': ['Calves'],
  'seated calf raise': ['Calves'],
  // Full body moves with a clear main muscle
  thruster: ['Quads', ['Front delts', 'Glutes', 'Triceps']],
  'dumbbell thruster': ['Quads', ['Front delts', 'Glutes', 'Triceps']],
  'wall ball': ['Quads', ['Front delts', 'Glutes']],
  'kettlebell swing': ['Glutes', ['Hamstrings', 'Lower back']],
  'power clean': ['Glutes', CLEAN],
  'hang power clean': ['Glutes', CLEAN],
  'squat clean': ['Quads', ['Glutes', 'Hamstrings', 'Traps']],
  'dumbbell clean': ['Glutes', CLEAN],
  'kettlebell clean': ['Glutes', CLEAN],
  'sandbag clean': ['Glutes', CLEAN],
  'clean and jerk': ['Glutes', ['Quads', 'Front delts', 'Traps', 'Triceps']],
  snatch: ['Glutes', ['Hamstrings', 'Quads', 'Traps', 'Front delts']],
  'power snatch': ['Glutes', ['Hamstrings', 'Quads', 'Traps', 'Front delts']],
  'dumbbell snatch': ['Glutes', ['Hamstrings', 'Front delts', 'Traps']],
  'kettlebell snatch': ['Glutes', ['Hamstrings', 'Front delts', 'Traps']],
  'sumo deadlift high pull': ['Traps', ['Glutes', 'Hamstrings', 'Side delts']],
  'ground to overhead': ['Glutes', ['Quads', 'Front delts', 'Traps']],
};

// The exercises that have a recipe (for tests: each must be in the catalog).
export const RECIPE_NAMES = Object.keys(RECIPES);

// An exercise the app doesn't know in detail counts for the usual muscle of its group.
const GROUP_MAIN: Partial<Record<Muscle, DetailMuscle>> = {
  Chest: 'Chest',
  Back: 'Lats',
  Shoulders: 'Front delts',
  Biceps: 'Biceps',
  Triceps: 'Triceps',
  Forearms: 'Forearms',
  Core: 'Abs',
  Quads: 'Quads',
  Hamstrings: 'Hamstrings',
  Glutes: 'Glutes',
  Calves: 'Calves',
};

// "Full body" moves without a recipe (burpees, man makers…) are spread over the big muscles.
const FULL_BODY: DetailMuscle[] = ['Quads', 'Hamstrings', 'Glutes', 'Lats', 'Front delts'];

// The share of one set each muscle gets from an exercise: 1 for the main muscle, ½ for helpers.
// When the trainer saved the exercise under another group than the catalog's, their choice wins.
export function muscleShares(name: string, savedMuscle: string | null): Map<DetailMuscle, number> {
  const shares = new Map<DetailMuscle, number>();
  const catalogMuscle = muscleOf(name);
  const main: Muscle | null = (savedMuscle as Muscle | null) ?? catalogMuscle;
  const recipe = RECIPES[name.trim().toLowerCase()];
  if (recipe && (savedMuscle === null || savedMuscle === catalogMuscle)) {
    shares.set(recipe[0], 1);
    for (const helper of recipe[1] ?? []) if (!shares.has(helper)) shares.set(helper, 0.5);
    return shares;
  }
  if (main === 'Full body') {
    for (const muscle of FULL_BODY) shares.set(muscle, 0.5);
    return shares;
  }
  const detail = main ? GROUP_MAIN[main] : undefined;
  if (detail) shares.set(detail, 1);
  return shares;
}

export type MuscleLevel = 'neglected' | 'maintaining' | 'growing' | 'overtrained';

// Requirement 19b's levels, with requirement 25h's weekly targets: from how many hard sets a week a
// muscle is maintaining, growing well, and possibly overtrained. Big muscles need more sets.
type Targets = { maintain: number; grow: number; over: number };
const BIG: Targets = { maintain: 4, grow: 10, over: 20 };
const MEDIUM: Targets = { maintain: 3, grow: 8, over: 16 };
const SMALL: Targets = { maintain: 2, grow: 6, over: 12 };
export const TARGETS: Record<DetailMuscle, Targets> = {
  Lats: BIG,
  Chest: BIG,
  Quads: BIG,
  Glutes: BIG,
  Hamstrings: BIG,
  Traps: MEDIUM,
  'Upper back': MEDIUM,
  'Lower back': MEDIUM,
  'Front delts': MEDIUM,
  Biceps: MEDIUM,
  Triceps: MEDIUM,
  Abs: MEDIUM,
  Calves: MEDIUM,
  'Side delts': SMALL,
  'Rear delts': SMALL,
  Brachialis: SMALL,
  Forearms: SMALL,
  Obliques: SMALL,
  Adductors: SMALL,
  Tibialis: SMALL,
};

export const LEVELS: { level: MuscleLevel; label: string; detail: string }[] = [
  { level: 'neglected', label: 'Neglected', detail: 'too few sets' },
  { level: 'maintaining', label: 'Maintaining', detail: 'enough to keep it' },
  { level: 'growing', label: 'Growing well', detail: 'enough to grow' },
  { level: 'overtrained', label: 'Possibly overtrained', detail: 'more than it recovers from' },
];

const ORDER: MuscleLevel[] = ['neglected', 'maintaining', 'growing', 'overtrained'];

export function levelOf(muscle: DetailMuscle, setsPerWeek: number): MuscleLevel {
  const target = TARGETS[muscle];
  if (setsPerWeek > target.over) return 'overtrained';
  if (setsPerWeek >= target.grow) return 'growing';
  if (setsPerWeek >= target.maintain) return 'maintaining';
  return 'neglected';
}

// A group's level is the middle one of its muscles' levels (the lower middle for an even count), so
// one busy muscle doesn't make the whole group look well trained, and one quiet one doesn't sink it.
export function groupLevel(levels: MuscleLevel[]): MuscleLevel {
  if (levels.length === 0) return 'neglected';
  const sorted = [...levels].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  return sorted[Math.floor((sorted.length - 1) / 2)];
}

// How far a muscle is toward the top of "growing well" (0–1), for the bars in the lists.
export function fillOf(muscle: DetailMuscle, setsPerWeek: number): number {
  return Math.max(0, Math.min(1, setsPerWeek / TARGETS[muscle].over));
}

// The share of one set each group gets: the biggest share any of its muscles got, so an exercise
// counts once per group (a bench press is one Chest set, not more).
export function groupShares(shares: Map<DetailMuscle, number>): Map<MuscleGroup, number> {
  const groups = new Map<MuscleGroup, number>();
  for (const [muscle, share] of shares) {
    const group = groupOf(muscle);
    groups.set(group, Math.max(groups.get(group) ?? 0, share));
  }
  return groups;
}
