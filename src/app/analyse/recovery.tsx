import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/auth/AuthProvider';
import { loadTraining } from '@/data/analysisRepo';
import { getProfile } from '@/data/profileRepo';
import { getActiveWorkout } from '@/data/workoutRepo';
import { groupOf, type MuscleGroup } from '@/domain/muscles';
import type { Sex } from '@/domain/profile';
import { daysSince, readyDay, recoveryOf, type RecoveryState } from '@/domain/recovery';
import type { TrainingWorkout } from '@/domain/training';
import type { Workout } from '@/domain/workout';
import { dateLocale, t } from '@/i18n/core';
import { muscleName } from '@/i18n/names';
import { BodyMap } from '@/ui/BodyMap';
import { haptic } from '@/ui/haptics';
import { InProgressBar } from '@/ui/InProgressBar';
import { TabBar } from '@/ui/TabBar';
import { FONT, RADIUS, type Theme, useTheme } from '@/ui/theme';

const STATE_LABEL: Record<RecoveryState, string> = { fresh: 'Fresh', recovering: 'Recovering', tired: 'Just trained' };

function stateColor(theme: Theme, state: RecoveryState): string {
  return { fresh: theme.accent, recovering: theme.recovering, tired: theme.trainedYesterday }[state];
}

// "ready today", "ready tomorrow", "ready Sunday".
function readyText(readyAt: Date, now: Date): string {
  const day = readyDay(readyAt, now);
  if (day === 'today') return t('ready later today');
  if (day === 'tomorrow') return t('ready tomorrow');
  return t('ready {day}', { day: readyAt.toLocaleDateString(dateLocale(), { weekday: 'long' }) });
}

// Recovery (1.4.0): the body coloured by how recently each muscle was trained, so the trainer sees
// what's ready before choosing today's workout. It informs; it never stops anyone training.
export default function Recovery() {
  const db = useSQLiteContext();
  const { user } = useAuth();
  const theme = useTheme();
  const [workouts, setWorkouts] = useState<TrainingWorkout[] | null>(null);
  const [active, setActive] = useState<Workout | null>(null);
  const [sex, setSex] = useState<Sex | null>(null);
  const [picked, setPicked] = useState<MuscleGroup | null>(null);
  const [error, setError] = useState<string | null>(null);
  const userId = user?.id;

  useFocusEffect(
    useCallback(() => {
      if (!userId) return;
      let cancelled = false;
      Promise.all([loadTraining(db, userId), getActiveWorkout(db, userId)])
        .then(([all, running]) => {
          if (cancelled) return;
          setWorkouts(all);
          setActive(running);
        })
        .catch(() => !cancelled && setError(t('Your workouts could not be loaded.')));
      getProfile(db, userId)
        .then((profile) => !cancelled && setSex(profile.sex))
        .catch(() => undefined);
      return () => {
        cancelled = true;
      };
    }, [db, userId]),
  );

  const now = useMemo(() => new Date(), [workouts]); // eslint-disable-line react-hooks/exhaustive-deps
  const recovery = useMemo(() => (workouts ? recoveryOf(workouts, now) : null), [workouts, now]);

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={{ color: theme.danger, fontSize: 16 }}>{error}</Text>
      </View>
    );
  }
  if (!recovery) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={theme.accent} />
      </View>
    );
  }

  const states = new Map(recovery.muscles.map((m) => [m.muscle, m.state]));
  const freshGroups = recovery.groups.filter((g) => g.state === 'fresh');
  // Until something is tapped, show the group that needs rest most.
  const shown =
    recovery.groups.find((g) => g.group === picked) ??
    recovery.groups.find((g) => g.state === 'tired') ??
    recovery.groups.find((g) => g.state === 'recovering') ??
    recovery.groups[0];
  const since = recovery.lastWorkout ? daysSince(recovery.lastWorkout, now) : null;

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic">
        <View style={styles.column}>
          <View style={styles.tiles}>
            <View style={[styles.tile, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Text style={[styles.tileLabel, { color: theme.textMuted }]}>{t('FRESH GROUPS')}</Text>
              <Text style={[styles.tileValue, { color: theme.accent }]}>
                {freshGroups.length}
                <Text style={[styles.tileOf, { color: theme.textMuted }]}> / {recovery.groups.length}</Text>
              </Text>
            </View>
            <View style={[styles.tile, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Text style={[styles.tileLabel, { color: theme.textMuted }]}>{t('LAST WORKOUT')}</Text>
              <Text style={[styles.tileValue, { color: theme.text }]}>
                {since === null ? '—' : since === 0 ? t('Today') : since === 1 ? t('Yesterday') : t('{n} days ago', { n: since })}
              </Text>
            </View>
          </View>

          <View style={[styles.card, styles.bodyCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <BodyMap
              colorOf={(muscle) => stateColor(theme, states.get(muscle) ?? 'fresh')}
              isSelected={(muscle) => groupOf(muscle) === shown.group}
              onSelect={(muscle) => setPicked(groupOf(muscle))}
              sex={sex}
            />
            <View style={styles.legend}>
              {(['fresh', 'recovering', 'tired'] as const).map((state) => (
                <View key={state} style={styles.legendItem}>
                  <View style={[styles.swatch, { backgroundColor: stateColor(theme, state) }]} />
                  <Text style={[styles.legendText, { color: theme.text }]}>{t(STATE_LABEL[state])}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* The tapped group (or the one that needs rest most), with each of its muscles. */}
          <View accessibilityLiveRegion="polite" style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.detailHead}>
              <View style={[styles.stateBar, { backgroundColor: stateColor(theme, shown.state) }]} />
              <View style={styles.flex}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>{muscleName(shown.group)}</Text>
                <Text style={[styles.small, { color: theme.textMuted }]}>
                  {t(STATE_LABEL[shown.state])}
                  {shown.readyAt ? ` · ${readyText(shown.readyAt, now)}` : ''}
                </Text>
              </View>
            </View>
            {shown.muscles.length > 1 &&
              shown.muscles.map((m) => (
                <View key={m.muscle} style={styles.muscleRow}>
                  <View style={[styles.dot, { backgroundColor: stateColor(theme, m.state) }]} />
                  <Text style={[styles.muscleName, { color: theme.text }]}>{muscleName(m.muscle)}</Text>
                  <Text style={[styles.small, { color: theme.textMuted }]}>
                    {m.readyAt ? readyText(m.readyAt, now) : t('ready')}
                  </Text>
                </View>
              ))}
          </View>

          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {recovery.groups.map((g) => (
              <Pressable
                key={g.group}
                accessibilityLabel={`${muscleName(g.group)}: ${t(STATE_LABEL[g.state])}${g.readyAt ? `, ${readyText(g.readyAt, now)}` : ''}`}
                accessibilityRole="button"
                accessibilityState={{ selected: g.group === shown.group }}
                onPress={() => {
                  haptic.select();
                  setPicked(g.group);
                }}
                style={({ pressed }) => [styles.groupRow, pressed && styles.pressed]}>
                <View style={[styles.dot, { backgroundColor: stateColor(theme, g.state) }]} />
                <Text style={[styles.groupName, { color: theme.text }, g.group === shown.group && styles.bold]}>
                  {muscleName(g.group)}
                </Text>
                <Text style={[styles.small, { color: theme.textMuted }]}>
                  {g.readyAt ? readyText(g.readyAt, now) : t(STATE_LABEL[g.state])}
                </Text>
                <Ionicons color={theme.textMuted} name="chevron-forward" size={16} />
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottom}>
        {active ? (
          <InProgressBar workout={active} />
        ) : (
          <Pressable
            accessibilityHint={t('Choose a manual or smart workout')}
            accessibilityRole="button"
            android_ripple={{ color: 'rgba(0,0,0,0.12)' }}
            onPress={() => {
              haptic.press();
              router.push('/workout');
            }}
            style={({ pressed }) => [styles.start, { backgroundColor: theme.accent }, pressed && styles.pressed]}>
            <Text style={[styles.startLabel, { color: theme.onAccent }]}>{t('Start a new workout')}</Text>
            {freshGroups.length > 0 && freshGroups.length < recovery.groups.length && (
              <Text numberOfLines={1} style={[styles.startDetail, { color: theme.onAccent }]}>
                {t('Fresh: {groups}', { groups: freshGroups.map((g) => muscleName(g.group)).join(', ') })}
              </Text>
            )}
          </Pressable>
        )}
        <TabBar current="analyse" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 20, paddingBottom: 20, flexGrow: 1 },
  column: { width: '100%', maxWidth: 560, alignSelf: 'center', gap: 14 },
  bottom: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingBottom: 14, gap: 10 },
  tiles: { flexDirection: 'row', gap: 8 },
  tile: { flex: 1, borderWidth: 1, borderRadius: RADIUS.tile, padding: 12 },
  tileLabel: { fontSize: 11, fontWeight: '600', letterSpacing: 0.9 },
  tileValue: { fontSize: 26, fontFamily: FONT.display, marginTop: 4 },
  tileOf: { fontSize: 16 },
  card: { borderWidth: 1, borderRadius: RADIUS.tile, padding: 16, gap: 8 },
  bodyCard: { paddingHorizontal: 10, paddingTop: 14, gap: 12 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 16 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendText: { fontSize: 12, fontWeight: '600' },
  swatch: { width: 12, height: 12, borderRadius: 3 },
  detailHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stateBar: { width: 10, height: 40, borderRadius: 5 },
  cardTitle: { fontSize: 18, fontWeight: '700' },
  small: { fontSize: 13 },
  bold: { fontWeight: '700' },
  flex: { flex: 1 },
  muscleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 22, minHeight: 30 },
  muscleName: { flex: 1, fontSize: 14 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  groupRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  groupName: { flex: 1, fontSize: 15 },
  start: { minHeight: 64, borderRadius: RADIUS.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, overflow: 'hidden' },
  startLabel: { fontSize: 20, fontFamily: FONT.display },
  startDetail: { fontSize: 12, fontWeight: '600', opacity: 0.75 },
  pressed: { opacity: 0.85 },
});
