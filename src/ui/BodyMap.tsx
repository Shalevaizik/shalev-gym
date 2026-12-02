import { useId } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { ClipPath, Defs, G, Line, Path, Polygon } from 'react-native-svg';

import type { BodyMuscle, MuscleLevel } from '@/domain/muscles';
import { muscleName } from '@/i18n/names';

import { BODY_ART, type ArtView } from './bodyArt';
import { useTheme, type Theme } from './theme';

// Which of the app's muscle groups each shape of the artwork belongs to. Shapes not listed (head,
// hair, neck, hands, feet, knees, ankles) are drawn but not tracked.
const SLUG_GROUP: Record<string, BodyMuscle> = {
  chest: 'Chest',
  deltoids: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearm: 'Forearms',
  abs: 'Core',
  obliques: 'Core',
  quadriceps: 'Quads',
  adductors: 'Quads',
  hamstring: 'Hamstrings',
  gluteal: 'Glutes',
  calves: 'Calves',
  tibialis: 'Calves',
  trapezius: 'Back',
  'upper-back': 'Back',
  'lower-back': 'Back',
};

// The artwork draws the male front shoulder as one shape, while the female one has a front and a
// side head. The app splits it the same way (requirement 25b: the artwork is extended where it does
// not yet separate a muscle): a line from the top of the shoulder down and outwards, matching the
// female drawing's split. Points are in the male front view's coordinates (0 0 724 1448).
const MALE_DELT_SPLIT = {
  left: { top: [249, 290], bottom: [214, 410], outer: 170, inner: 300 },
  right: { top: [481, 290], bottom: [519, 410], outer: 560, inner: 430 },
} as const;

export function levelColor(theme: Theme, level: MuscleLevel): string {
  return {
    neglected: theme.heatNeglected,
    maintaining: theme.heatMaintaining,
    growing: theme.heatGrowing,
    overtrained: theme.heatOvertrained,
  }[level];
}

type Props = {
  // The colour of each muscle group: its level on the monthly heat map, or its recovery.
  colorOf: (muscle: BodyMuscle) => string;
  selected: BodyMuscle | null;
  onSelect: (muscle: BodyMuscle) => void;
  // The body that matches the profile (requirement 20a); the male body until a sex is set.
  sex?: 'male' | 'female' | null;
};

// Front and back of a realistic body (requirement 25b), each muscle coloured by its group, with the
// selected group outlined in white. Tapping a muscle selects its group; the list below the map does
// the same in words.
export function BodyMap({ colorOf, selected, onSelect, sex }: Props) {
  const body = sex === 'female' ? 'female' : 'male';
  return (
    <View style={styles.row}>
      <Figure colorOf={colorOf} label="Front" onSelect={onSelect} selected={selected} splitDelts={body === 'male'} view={BODY_ART[body].front} />
      <Figure colorOf={colorOf} label="Back" onSelect={onSelect} selected={selected} view={BODY_ART[body].back} />
    </View>
  );
}

function Figure({
  view,
  label,
  colorOf,
  selected,
  onSelect,
  splitDelts = false,
}: {
  view: ArtView;
  label: string;
  colorOf: (muscle: BodyMuscle) => string;
  selected: BodyMuscle | null;
  onSelect: (muscle: BodyMuscle) => void;
  splitDelts?: boolean;
}) {
  const theme = useTheme();
  // Clip ids must be unique on the page and safe inside url(#…).
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [vx, vy, vw, vh] = view.viewBox.split(' ').map(Number);

  const fillFor = (slug: string) => {
    if (slug === 'hair') return '#262A2F';
    const group = SLUG_GROUP[slug];
    return group ? colorOf(group) : theme.bodyNeutral;
  };
  const outlined = (slug: string) => {
    const group = SLUG_GROUP[slug];
    return group !== undefined && group === selected;
  };

  // Tap areas: the box around each tracked shape, biggest first so smaller muscles sit on top.
  const taps = view.parts
    .filter((part) => SLUG_GROUP[part.slug])
    .flatMap((part) =>
      Object.values(part.sides)
        .filter((side) => side?.box)
        .map((side) => ({ group: SLUG_GROUP[part.slug], box: side!.box! })),
    )
    .sort((a, b) => (b.box[2] - b.box[0]) * (b.box[3] - b.box[1]) - (a.box[2] - a.box[0]) * (a.box[3] - a.box[1]));

  return (
    <View style={styles.figure}>
      <View style={[styles.drawing, { aspectRatio: vw / vh }]}>
        <Svg accessibilityLabel={`${label} of the body`} height="100%" viewBox={view.viewBox} width="100%">
          {splitDelts && (
            <Defs>
              {(['left', 'right'] as const).map((side) => {
                const g = MALE_DELT_SPLIT[side];
                return (
                  <G key={side}>
                    <ClipPath id={`${id}front${side}`}>
                      <Polygon points={`${g.top} ${g.inner},${g.top[1]} ${g.inner},${g.bottom[1]} ${g.bottom}`} />
                    </ClipPath>
                    <ClipPath id={`${id}side${side}`}>
                      <Polygon points={`${g.outer},${g.top[1]} ${g.top} ${g.bottom} ${g.outer},${g.bottom[1]}`} />
                    </ClipPath>
                  </G>
                );
              })}
            </Defs>
          )}
          <Path d={view.outline} fill="none" stroke="#525A63" strokeWidth={3} />
          {view.parts.map((part) =>
            Object.entries(part.sides).map(([side, art]) =>
              art!.paths.map((d, index) => {
                const key = `${part.slug}${side}${index}`;
                const fill = fillFor(part.slug);
                const stroke = outlined(part.slug) ? { stroke: theme.text, strokeWidth: 6, strokeLinejoin: 'round' as const } : {};
                if (splitDelts && part.slug === 'deltoids' && (side === 'left' || side === 'right')) {
                  const g = MALE_DELT_SPLIT[side];
                  // Front and side heads, then a thin gap between them, like the female drawing.
                  return (
                    <G key={key}>
                      <Path clipPath={`url(#${id}front${side})`} d={d} fill={fill} {...stroke} />
                      <Path clipPath={`url(#${id}side${side})`} d={d} fill={fill} {...stroke} />
                      <Line stroke={theme.background} strokeWidth={6} x1={g.top[0]} x2={g.bottom[0]} y1={g.top[1] + 8} y2={g.bottom[1] - 4} />
                    </G>
                  );
                }
                return <Path key={key} d={d} fill={fill} {...stroke} />;
              }),
            ),
          )}
        </Svg>
        {/* Tap areas over each muscle; the drawing itself doesn't take taps in every browser. */}
        {taps.map(({ group, box }, index) => (
          <Pressable
            key={`tap${index}`}
            accessibilityLabel={`${muscleName(group)}, ${label.toLowerCase()} of the body`}
            accessibilityRole="button"
            accessibilityState={{ selected: group === selected }}
            onPress={() => onSelect(group)}
            style={{
              position: 'absolute',
              left: `${((box[0] - vx) / vw) * 100}%`,
              top: `${((box[1] - vy) / vh) * 100}%`,
              width: `${((box[2] - box[0]) / vw) * 100}%`,
              height: `${((box[3] - box[1]) / vh) * 100}%`,
            }}
          />
        ))}
      </View>
      <Text style={[styles.caption, { color: theme.textMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', gap: 12 },
  figure: { flex: 1, maxWidth: 180, alignItems: 'center' },
  drawing: { width: '100%' },
  caption: { fontSize: 12, fontWeight: '600', letterSpacing: 0.9, marginTop: 4 },
});
