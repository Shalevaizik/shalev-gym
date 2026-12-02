import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { formatRest, REST_STEP_S, type RestState } from '@/domain/rest';
import { t } from '@/i18n/core';

import { haptic } from './haptics';
import { FONT, RADIUS, useTheme } from './theme';

type Props = {
  state: RestState;
  targetS: number;
  size: number;
  onAdjust: (deltaS: number) => void;
  onSkip: () => void;
};

// The big rest ring between sets: violet while resting, counting down; lime once the rest is over,
// counting up ("Ready · +0:35"). −15 s / +15 s change this exercise's rest; Skip hides the ring.
export function RestTimer({ state, targetS, size, onAdjust, onSkip }: Props) {
  const theme = useTheme();
  const stroke = Math.max(8, Math.round(size / 16));
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const resting = state.phase === 'resting';
  const color = resting ? theme.info : theme.accent;
  const shown = resting ? circumference * state.fraction : circumference;
  const label = resting
    ? t('Rest: {left} left of {total}', { left: formatRest(state.leftS), total: formatRest(targetS) })
    : t('Ready. Rested {time}', { time: formatRest(state.restedS) });

  return (
    <View style={styles.wrap}>
      <View accessibilityLabel={label} accessibilityLiveRegion="polite" accessible style={{ width: size, height: size }}>
        <Svg height={size} width={size}>
          <Circle cx={size / 2} cy={size / 2} fill="none" r={r} stroke={theme.surfaceStrong} strokeWidth={stroke} />
          <Circle
            cx={size / 2}
            cy={size / 2}
            fill="none"
            r={r}
            stroke={color}
            strokeDasharray={`${shown} ${circumference}`}
            strokeLinecap="round"
            strokeWidth={stroke}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </Svg>
        <View style={styles.center}>
          <Text style={[styles.eyebrow, { color }]}>{resting ? t('REST') : t('READY')}</Text>
          <Text
            adjustsFontSizeToFit
            numberOfLines={1}
            style={[styles.time, { color: resting ? theme.text : theme.accent, fontSize: Math.round(size * 0.27) }]}>
            {resting ? formatRest(state.leftS) : `+${formatRest(state.overS)}`}
          </Text>
          <Text style={[styles.sub, { color: theme.textMuted }]}>
            {resting ? t('of {total}', { total: formatRest(targetS) }) : t('rested {time}', { time: formatRest(state.restedS) })}
          </Text>
        </View>
      </View>
      <View style={styles.buttons}>
        <Small label={`−${REST_STEP_S} s`} hint={t('Shorter rest for this exercise')} onPress={() => onAdjust(-REST_STEP_S)} />
        <Small label={`+${REST_STEP_S} s`} hint={t('Longer rest for this exercise')} onPress={() => onAdjust(REST_STEP_S)} />
        <Small label={t('Skip')} hint={t('Hides the rest timer until your next set')} onPress={onSkip} />
      </View>
    </View>
  );
}

function Small({ label, hint, onPress }: { label: string; hint: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityHint={hint}
      accessibilityRole="button"
      android_ripple={{ color: theme.ripple }}
      onPress={() => {
        haptic.select();
        onPress();
      }}
      style={({ pressed }) => [
        styles.small,
        { borderColor: theme.border, backgroundColor: theme.surface },
        pressed && styles.pressed,
      ]}>
      <Text style={[styles.smallText, { color: theme.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 10 },
  center: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  time: { fontFamily: FONT.display, fontVariant: ['tabular-nums'] },
  sub: { fontSize: 13 },
  buttons: { flexDirection: 'row', gap: 8 },
  small: { minHeight: 44, minWidth: 64, paddingHorizontal: 12, borderWidth: 1, borderRadius: RADIUS.pill, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  smallText: { fontSize: 14, fontWeight: '600' },
  pressed: { opacity: 0.8 },
});
