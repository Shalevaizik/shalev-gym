import { useId, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { ClipPath, Defs, G, Line, Path, Polygon } from 'react-native-svg';

import type { DetailMuscle, MuscleLevel } from '@/domain/muscles';

import { BODY_ART, type ArtView } from './bodyArt';
import { useTheme, type Theme } from './theme';

// Which muscle (requirement 25c) each shape of the artwork is. Shapes not listed (head, hair, neck,
// hands, feet, knees, ankles) are drawn but not tracked. Brachialis has no shape of its own.
const SLUG_MUSCLE: Record<string, DetailMuscle> = {
  trapezius: 'Traps',
  lats: 'Lats',
  'upper-back': 'Upper back',
  'lower-back': 'Lower back',
  'front-delts': 'Front delts',
  'side-delts': 'Side delts',
  'rear-delts': 'Rear delts',
  chest: 'Chest',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearm: 'Forearms',
  abs: 'Abs',
  obliques: 'Obliques',
  gluteal: 'Glutes',
  quadriceps: 'Quads',
  hamstring: 'Hamstrings',
  adductors: 'Adductors',
  calves: 'Calves',
  tibialis: 'Tibialis',
};

// The artwork draws the male front shoulder as one shape, while the female one has a front and a
// side head. The app splits it the same way (requirement 25b: the artwork is extended where it does
// not yet separate a muscle): a line from the top of the shoulder down and outwards, matching the
// female drawing's split. Points are in the male front view's coordinates (0 0 724 1448). Each head
// also gets its own tap area: the inner part of the shoulder's box is the front head.
const MALE_DELT_SPLIT = {
  left: { top: [249, 290], bottom: [214, 410], outer: 170, inner: 300, taps: { side: [193, 298, 232, 398], front: [232, 298, 278, 398] } },
  right: { top: [481, 290], bottom: [519, 410], outer: 560, inner: 430, taps: { side: [500, 296, 543, 398], front: [449, 296, 500, 398] } },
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
  // The colour of each muscle: its level on the monthly heat map, or its recovery.
  colorOf: (muscle: DetailMuscle) => string;
  // Muscles outlined in white: the tapped muscle, or every muscle of a tapped group.
  isSelected: (muscle: DetailMuscle) => boolean;
  // Called with the muscle under (or nearest to) the finger; the screen decides what to select. Small
  // muscles like the delt heads are too small to pick reliably with a finger, so screens select the
  // muscle's group and offer its muscles in a list.
  onSelect: (muscle: DetailMuscle) => void;
  // The body that matches the profile (requirement 20a); the male body until a sex is set.
  sex?: 'male' | 'female' | null;
};

// Front and back of a realistic body (requirement 25b, e): each muscle coloured on its own, the
// selected ones outlined. The list below the map shows the groups and their muscles.
export function BodyMap({ colorOf, isSelected, onSelect, sex }: Props) {
  const body = sex === 'female' ? 'female' : 'male';
  const shared = { colorOf, isSelected, onSelect };
  return (
    <View style={styles.row}>
      <Figure {...shared} label="Front" splitDelts={body === 'male'} view={BODY_ART[body].front} />
      <Figure {...shared} label="Back" view={BODY_ART[body].back} />
    </View>
  );
}

type Box = readonly [number, number, number, number];

function Figure({
  view,
  label,
  colorOf,
  isSelected,
  onSelect,
  splitDelts = false,
}: Omit<Props, 'sex'> & { view: ArtView; label: string; splitDelts?: boolean }) {
  const theme = useTheme();
  // Clip ids must be unique on the page and safe inside url(#…).
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [vx, vy, vw, vh] = view.viewBox.split(' ').map(Number);

  const fillFor = (muscle: DetailMuscle | undefined, slug: string) =>
    slug === 'hair' ? '#262A2F' : muscle ? colorOf(muscle) : theme.bodyNeutral;
  const strokeFor = (muscle: DetailMuscle | undefined) =>
    muscle && isSelected(muscle) ? { stroke: theme.text, strokeWidth: 6, strokeLinejoin: 'round' as const } : {};

  // The box around each tracked shape, for finding the muscle under a tap.
  const taps: { muscle: DetailMuscle; box: Box }[] = [];
  for (const part of view.parts) {
    for (const [side, art] of Object.entries(part.sides)) {
      if (splitDelts && part.slug === 'deltoids' && (side === 'left' || side === 'right')) {
        taps.push({ muscle: 'Side delts', box: MALE_DELT_SPLIT[side].taps.side });
        taps.push({ muscle: 'Front delts', box: MALE_DELT_SPLIT[side].taps.front });
      } else if (SLUG_MUSCLE[part.slug] && art?.box) taps.push({ muscle: SLUG_MUSCLE[part.slug], box: art.box });
    }
  }
  // One tap layer over the whole figure finds the muscle under the finger: the smallest box that
  // holds the tap, or else the nearest muscle within about a fingertip, so imprecise taps still land.
  const [size, setSize] = useState({ width: 0, height: 0 });
  const area = (b: Box) => (b[2] - b[0]) * (b[3] - b[1]);
  const reach = vw * 0.09;
  function muscleAt(px: number, py: number): DetailMuscle | null {
    if (!size.width || !size.height) return null;
    const x = vx + (px / size.width) * vw;
    const y = vy + (py / size.height) * vh;
    let best: { muscle: DetailMuscle; inside: boolean; score: number } | null = null;
    for (const { muscle, box } of taps) {
      const dx = Math.max(box[0] - x, 0, x - box[2]);
      const dy = Math.max(box[1] - y, 0, y - box[3]);
      const inside = dx === 0 && dy === 0;
      const score = inside ? area(box) : Math.hypot(dx, dy);
      if (!inside && score > reach) continue;
      if (!best || (inside && !best.inside) || (inside === best.inside && score < best.score)) best = { muscle, inside, score };
    }
    return best?.muscle ?? null;
  }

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
                if (splitDelts && part.slug === 'deltoids' && (side === 'left' || side === 'right')) {
                  const g = MALE_DELT_SPLIT[side];
                  // Front and side heads, each in its own colour, with a thin gap between them.
                  return (
                    <G key={key}>
                      <Path clipPath={`url(#${id}front${side})`} d={d} fill={fillFor('Front delts', part.slug)} {...strokeFor('Front delts')} />
                      <Path clipPath={`url(#${id}side${side})`} d={d} fill={fillFor('Side delts', part.slug)} {...strokeFor('Side delts')} />
                      <Line stroke={theme.panel} strokeWidth={6} x1={g.top[0]} x2={g.bottom[0]} y1={g.top[1] + 8} y2={g.bottom[1] - 4} />
                    </G>
                  );
                }
                const muscle = SLUG_MUSCLE[part.slug];
                return <Path key={key} d={d} fill={fillFor(muscle, part.slug)} {...strokeFor(muscle)} />;
              }),
            ),
          )}
        </Svg>
        {/* The tap layer (the drawing itself doesn't take taps in every browser). Screen readers use
            the list under the map instead, where every group and muscle is its own button. */}
        <Pressable
          accessibilityHint="Tap a muscle to select its group. The list below has every muscle."
          accessibilityLabel={`${label} of the body`}
          onLayout={(event) => setSize({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height })}
          onPress={(event) => {
            // Phones give the finger's place as locationX/Y; in a browser the press is a mouse click,
            // which has it as offsetX/Y (relative to this layer, the click's target).
            const native = event.nativeEvent as { locationX?: number; locationY?: number; offsetX?: number; offsetY?: number };
            const x = native.locationX ?? native.offsetX;
            const y = native.locationY ?? native.offsetY;
            if (x === undefined || y === undefined) return;
            const muscle = muscleAt(x, y);
            if (muscle) onSelect(muscle);
          }}
          style={StyleSheet.absoluteFill}
        />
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
