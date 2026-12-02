import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { RING_DAYS } from '@/domain/week';
import { t } from '@/i18n/core';

import { FONT, useTheme } from './theme';

type Props = { workouts: number; weightsMin: number; cardioMin: number; size?: number };

// The weekly ring (Shalev, 2026-12-02). Outer ring: one seventh per workout this week, full at
// seven, with the number in the middle (which days is the week strip's job). Inner ring: the week's
// training time split between weights (lime) and cardio (violet); grey until there is any.
//
// Proportions: thin strokes (outer about 5% of the size, inner about 3%), a clear gap between the
// rings, and the number and its caption sized to sit well inside the inner ring.
export function WeekRing({ workouts, weightsMin, cardioMin, size = 200 }: Props) {
  const theme = useTheme();
  const c = size / 2;
  const outerWidth = Math.round(size * 0.05);
  const innerWidth = Math.round(size * 0.03);
  const outerR = c - outerWidth / 2 - 1;
  const innerR = outerR - outerWidth / 2 - size * 0.05 - innerWidth / 2;
  const total = weightsMin + cardioMin;
  const weightsShare = total > 0 ? weightsMin / total : 0;
  const weightsPct = Math.round(weightsShare * 100);

  // An arc from the top, clockwise, starting at `from` and covering `share` of the circle, with `gap`
  // left empty at its ends. Round caps reach half a stroke past each end, so that much is taken off
  // too, keeping the visible ends where they belong.
  const arc = (r: number, width: number, share: number, from = 0, gap = 0) => {
    const length = 2 * Math.PI * r;
    const drawn = Math.max(0.001, share * length - width - gap);
    return { strokeDasharray: `${drawn} ${length}`, strokeDashoffset: -(from * length + width / 2 + gap / 2) };
  };
  const both = weightsMin > 0 && cardioMin > 0;

  return (
    <View
      accessibilityLabel={
        total > 0
          ? t('{n} workouts this week. Training time: weights {w}%, cardio {c}%.', { n: workouts, w: weightsPct, c: 100 - weightsPct })
          : t('{n} workouts this week.', { n: workouts })
      }
      accessible
      style={{ width: size, height: size }}>
      <Svg height={size} width={size}>
        <Circle cx={c} cy={c} fill="none" r={outerR} stroke={theme.surfaceStrong} strokeWidth={outerWidth} />
        {workouts > 0 && (
          <Circle
            cx={c}
            cy={c}
            fill="none"
            origin={`${c}, ${c}`}
            r={outerR}
            rotation={-90}
            stroke={theme.accent}
            strokeLinecap="round"
            strokeWidth={outerWidth}
            {...(workouts >= RING_DAYS
              ? { strokeDasharray: undefined }
              : arc(outerR, outerWidth, workouts / RING_DAYS))}
          />
        )}
        <Circle cx={c} cy={c} fill="none" r={innerR} stroke={theme.surfaceStrong} strokeWidth={innerWidth} />
        {weightsMin > 0 && (
          <Circle
            cx={c}
            cy={c}
            fill="none"
            origin={`${c}, ${c}`}
            r={innerR}
            rotation={-90}
            stroke={theme.accent}
            strokeLinecap="round"
            strokeWidth={innerWidth}
            {...(both ? arc(innerR, innerWidth, weightsShare, 0, innerWidth * 1.5) : { strokeDasharray: undefined })}
          />
        )}
        {cardioMin > 0 && (
          <Circle
            cx={c}
            cy={c}
            fill="none"
            origin={`${c}, ${c}`}
            r={innerR}
            rotation={-90}
            stroke={theme.info}
            strokeLinecap="round"
            strokeWidth={innerWidth}
            {...(both ? arc(innerR, innerWidth, 1 - weightsShare, weightsShare, innerWidth * 1.5) : { strokeDasharray: undefined })}
          />
        )}
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        <Text style={[styles.count, { color: theme.text, fontSize: Math.round(size * 0.26), lineHeight: Math.round(size * 0.28) }]}>
          {workouts}
        </Text>
        <Text style={[styles.caption, { color: theme.textMuted }]}>
          {workouts === 1 ? t('WORKOUT') : t('WORKOUTS')}
        </Text>
        <Text style={[styles.sub, { color: theme.textMuted }]}>{t('this week')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  count: { fontFamily: FONT.display, includeFontPadding: false, textAlignVertical: 'center' },
  caption: { fontSize: 11, lineHeight: 14, fontWeight: '700', letterSpacing: 1.2 },
  sub: { fontSize: 11, lineHeight: 14 },
});
