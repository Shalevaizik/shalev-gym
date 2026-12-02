import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/auth/AuthProvider';
import { listExercises } from '@/data/exerciseRepo';
import { getActiveWorkout } from '@/data/workoutRepo';
import type { LoggedExercise } from '@/domain/exerciseLog';
import { durationMs, formatClock, formatDuration, type Workout } from '@/domain/workout';
import { exerciseName, t } from '@/i18n/core';

import { haptic } from './haptics';
import { FONT, RADIUS, useTheme } from './theme';

type Props = {
  // The running workout when the screen already knows it (Home); otherwise the bar looks it up.
  workout?: Workout | null;
};

// "Workout in progress" (design v2): while a workout runs, this lime bar sits above the tab bar with
// the exercise, the next set and the clock, and takes the trainer back to the workout. It's how the
// workout screen's Minimise button is undone. With no workout running it shows nothing.
export function InProgressBar({ workout: given }: Props) {
  const db = useSQLiteContext();
  const { user } = useAuth();
  const theme = useTheme();
  const [found, setFound] = useState<Workout | null>(null);
  const [exercises, setExercises] = useState<LoggedExercise[]>([]);
  const [now, setNow] = useState(() => new Date());
  const userId = user?.id;
  const workout = given === undefined ? found : given;
  const workoutId = workout?.id ?? null;

  useFocusEffect(
    useCallback(() => {
      if (!userId) return;
      let cancelled = false;
      (async () => {
        try {
          const running = given === undefined ? await getActiveWorkout(db, userId) : null;
          if (cancelled) return;
          if (given === undefined) setFound(running);
          const id = given === undefined ? running?.id : workoutId;
          setExercises(id ? await listExercises(db, userId, id) : []);
        } catch {
          // The bar is a shortcut: if it can't load, the Workouts tab still leads back.
        }
      })();
      return () => {
        cancelled = true;
      };
    }, [db, userId, given, workoutId]),
  );

  useEffect(() => {
    if (!workoutId) return;
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, [workoutId]);

  if (!workout || workout.endedAt !== null) return null;

  const current = exercises.filter((e) => e.finishedAt === null).at(-1) ?? null;
  const detail = current
    ? current.equipment === 'cardio'
      ? exerciseName(current.name)
      : t('{name} · set {n} next', { name: exerciseName(current.name), n: current.sets.length + 1 })
    : t('Choosing the next exercise');
  const elapsed = durationMs(workout, now);

  return (
    <Pressable
      accessibilityHint={t('Goes back to the workout in progress')}
      accessibilityLabel={t('Workout in progress: {detail}, {time}', { detail, time: formatDuration(elapsed) })}
      accessibilityRole="button"
      android_ripple={{ color: 'rgba(0,0,0,0.12)' }}
      onPress={() => {
        haptic.press();
        router.push({ pathname: '/workout/[id]', params: { id: workout.id } });
      }}
      style={({ pressed }) => [styles.bar, { backgroundColor: theme.accent }, pressed && styles.pressed]}>
      <View style={[styles.live, { backgroundColor: theme.onAccent }]}>
        <View style={[styles.liveDot, { backgroundColor: theme.accent }]} />
      </View>
      <View style={styles.text}>
        <Text style={[styles.eyebrow, { color: theme.onAccent }]}>{t('WORKOUT IN PROGRESS')}</Text>
        <Text numberOfLines={1} style={[styles.detail, { color: theme.onAccent }]}>
          {detail}
        </Text>
      </View>
      <Text style={[styles.clock, { color: theme.onAccent }]}>{formatClock(elapsed)}</Text>
      <Ionicons color={theme.onAccent} name="chevron-up" size={22} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: 64,
    borderRadius: RADIUS.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: 10,
    paddingRight: 16,
    overflow: 'hidden',
  },
  live: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  liveDot: { width: 12, height: 12, borderRadius: 6 },
  text: { flex: 1, minWidth: 0 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, opacity: 0.7 },
  detail: { fontSize: 17, fontFamily: FONT.display },
  clock: { fontSize: 20, fontFamily: FONT.display, fontVariant: ['tabular-nums'] },
  pressed: { opacity: 0.88 },
});
