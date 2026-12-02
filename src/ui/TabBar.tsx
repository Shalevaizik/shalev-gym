import Ionicons from '@expo/vector-icons/Ionicons';
import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { IconName } from './Button';
import { haptic } from './haptics';
import { RADIUS, useTheme } from './theme';

export type Tab = 'home' | 'workouts' | 'analyse';

// Eat and Challenge come back here once they exist (1.4.0 hides "coming soon" tabs: Keep it simple).
const TABS: { key: Tab; label: string; icon: IconName; href: Href }[] = [
  { key: 'home', label: 'Home', icon: 'home-outline', href: '/' },
  { key: 'workouts', label: 'Workouts', icon: 'barbell-outline', href: '/workout' },
  { key: 'analyse', label: 'Analyse', icon: 'stats-chart-outline', href: '/analyse' },
];

type Props = { current: Tab };

// The bottom tab bar of design D: Home, Workouts, Analyse.
export function TabBar({ current }: Props) {
  const theme = useTheme();
  return (
    <View accessibilityRole="tablist" style={[styles.bar, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      {TABS.map((tab) => {
        const selected = tab.key === current;
        return (
          <Pressable
            key={tab.key}
            accessibilityLabel={tab.label}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            android_ripple={{ color: theme.ripple, borderless: true }}
            onPress={() => {
              haptic.select();
              if (!selected) router.navigate(tab.href);
            }}
            style={({ pressed }) => [
              styles.tab,
              selected && { backgroundColor: theme.surfaceStrong },
              pressed && styles.pressed,
            ]}>
            <Ionicons color={selected ? theme.text : theme.textMuted} name={tab.icon} size={21} />
            <Text style={[styles.label, { color: selected ? theme.text : theme.textMuted }]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', borderWidth: 1, borderRadius: RADIUS.pill, padding: 5 },
  tab: { flex: 1, minHeight: 52, borderRadius: RADIUS.pill, alignItems: 'center', justifyContent: 'center', gap: 2 },
  label: { fontSize: 11, fontWeight: '600' },
  pressed: { opacity: 0.7 },
});
