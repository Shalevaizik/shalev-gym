import Ionicons from '@expo/vector-icons/Ionicons';
import { randomUUID } from 'expo-crypto';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/auth/AuthProvider';
import { loadTraining, markSummarySeen, monthHasWorkouts, summarySeenMonth } from '@/data/analysisRepo';
import { dismissWeightReminder, getProfile } from '@/data/profileRepo';
import { closeStaleWorkout, getActiveWorkout, startWorkout } from '@/data/workoutRepo';
import { needsWeightReminder, type Profile } from '@/domain/profile';
import { formatMonth, monthKey, shiftMonth, type TrainingWorkout } from '@/domain/training';
import { WEEKLY_SET_GOAL, WEEKLY_WORKOUT_GOAL, weekOf } from '@/domain/week';
import type { Workout } from '@/domain/workout';
import { workoutTitle } from '@/domain/workoutTitle';
import { dateLocale, t } from '@/i18n/core';
import { Button } from '@/ui/Button';
import { Glow } from '@/ui/Glow';
import { haptic } from '@/ui/haptics';
import { InProgressBar } from '@/ui/InProgressBar';
import { TabBar } from '@/ui/TabBar';
import { FONT, RADIUS, useTheme } from '@/ui/theme';
import { WeekRing } from '@/ui/WeekRing';
import { WeekStrip } from '@/ui/WeekStrip';

function greeting(now: Date): string {
  const hour = now.getHours();
  if (hour < 12) return t('Good morning');
  if (hour < 18) return t('Good afternoon');
  return t('Good evening');
}

// The start screen (requirement 18, design D): this week's ring and days, one big button to start
// or continue a workout, and the tab bar (Home, Workouts, Analyse).
export default function Start() {
  const db = useSQLiteContext();
  const { user } = useAuth();
  const theme = useTheme();
  const [active, setActive] = useState<Workout | null>(null);
  const [training, setTraining] = useState<TrainingWorkout[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [readyMonth, setReadyMonth] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const userId = user?.id;

  useFocusEffect(
    useCallback(() => {
      if (!userId) return;
      let cancelled = false;
      (async () => {
        try {
          await closeStaleWorkout(db, userId, new Date());
          const lastMonth = shiftMonth(monthKey(new Date()), -1);
          const [workout, loadedProfile, trained, seen, all] = await Promise.all([
            getActiveWorkout(db, userId),
            getProfile(db, userId),
            monthHasWorkouts(db, userId, lastMonth),
            summarySeenMonth(db, userId),
            loadTraining(db, userId),
          ]);
          if (cancelled) return;
          setActive(workout);
          setProfile(loadedProfile);
          setTraining(all);
          // Requirement 12: a finished month's summary is announced until it is opened.
          setReadyMonth(trained && (seen ?? '') < lastMonth ? lastMonth : null);
        } catch {
          if (!cancelled) setError(t('Your data could not be loaded.'));
        }
      })();
      return () => {
        cancelled = true;
      };
    }, [db, userId]),
  );

  const now = useMemo(() => new Date(), [training]); // eslint-disable-line react-hooks/exhaustive-deps
  const week = useMemo(
    () =>
      weekOf(
        training
          .filter((w) => w.exercises.some((e) => e.sets.length > 0))
          .map((w) => ({
            startedAt: w.startedAt,
            title: w.title ?? workoutTitle(w.exercises.map((e) => ({ name: e.name, muscle: e.muscle, sets: e.sets.length }))),
            sets: w.exercises.reduce((n, e) => n + e.sets.length, 0),
          })),
        now,
      ),
    [training, now],
  );

  async function notNow() {
    if (!userId) return;
    const at = new Date();
    setProfile((current) => current && { ...current, reminderDismissedAt: at.toISOString() });
    try {
      await dismissWeightReminder(db, userId, at);
    } catch {
      // Only the reminder is affected: it shows again next time.
    }
  }

  // One tap starts a workout and opens it (IDEAS 2026-11-30: "start a workout in one tap"). Smart
  // workout will be offered here once it exists; Previous workouts stays under the Workouts tab.
  async function start() {
    if (!userId || starting) return;
    haptic.press();
    setError(null);
    setStarting(true);
    try {
      const workout = await startWorkout(db, userId, randomUUID(), new Date());
      router.push({ pathname: '/workout/[id]', params: { id: workout.id } });
    } catch {
      setError(t('The workout could not be started. Please try again.'));
    } finally {
      setStarting(false);
    }
  }

  const remind = profile !== null && needsWeightReminder(profile, new Date());
  const firstTime = profile !== null && profile.weight === null;

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <Glow left={10} top={120} />
      {/* The list scrolls in the space above the start button and tab bar, so the button never covers
          the week (bug 2026-11-30). */}
      <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic" style={styles.flex}>
        <View style={styles.column}>
          <View>
            <Text style={[styles.eyebrow, { color: theme.textMuted }]}>
              {now.toLocaleDateString(dateLocale(), { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase()}
            </Text>
            <Text accessibilityRole="header" style={[styles.hello, { color: theme.text }]}>
              {greeting(now)}
            </Text>
          </View>

          {readyMonth && (
            <View style={[styles.card, styles.reminder, { backgroundColor: theme.surface, borderColor: theme.accent }]}>
              <View style={styles.reminderTitleRow}>
                <Ionicons color={theme.accent} name="body" size={22} />
                <Text style={[styles.reminderTitle, { color: theme.text }]}>
                  {t('Your {month} summary is ready', { month: formatMonth(readyMonth) })}
                </Text>
              </View>
              <Text style={[styles.reminderText, { color: theme.textMuted }]}>
                {t('See which muscles you trained most, your records, and what to focus on this month.')}
              </Text>
              <View style={styles.reminderActions}>
                <View style={styles.flex}>
                  <Button
                    label={t('Open summary')}
                    onPress={() => router.push({ pathname: '/analyse/monthly', params: { month: readyMonth } })}
                  />
                </View>
                <View style={styles.flex}>
                  <Button
                    label={t('Later')}
                    onPress={() => {
                      const month = readyMonth;
                      setReadyMonth(null);
                      if (userId) markSummarySeen(db, userId, month, new Date()).catch(() => undefined);
                    }}
                    variant="secondary"
                  />
                </View>
              </View>
            </View>
          )}
          {/* The profile reminder as one slim line (IDEAS 2026-11-30), not a big card. */}
          {remind && (
            <View style={[styles.banner, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Pressable
                accessibilityHint={
                  firstTime
                    ? t('Add your age, height and weight so bodyweight exercises count toward your progress.')
                    : t('It’s been a month. A quick update keeps your bodyweight exercises accurate.')
                }
                accessibilityRole="button"
                onPress={() => router.push('/profile')}
                style={({ pressed }) => [styles.bannerMain, pressed && styles.pressed]}>
                <Ionicons color={theme.info} name={firstTime ? 'person-circle-outline' : 'scale-outline'} size={20} />
                <Text numberOfLines={1} style={[styles.bannerText, { color: theme.text }]}>
                  {firstTime ? t('Set up your profile') : t('Time to update your weight')}
                </Text>
                <Ionicons color={theme.textMuted} name="chevron-forward" size={16} />
              </Pressable>
              <Pressable
                accessibilityLabel={t('Not now')}
                accessibilityRole="button"
                hitSlop={6}
                onPress={notNow}
                style={({ pressed }) => [styles.bannerClose, pressed && styles.pressed]}>
                <Ionicons color={theme.textMuted} name="close" size={20} />
              </Pressable>
            </View>
          )}

          <View style={[styles.card, styles.ringCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {/* One number per graphic (IDEAS 2026-11-30): the ring is workouts; sets are a line under it. */}
            <WeekRing workoutGoal={WEEKLY_WORKOUT_GOAL} workouts={week.workouts} />
            <Text style={[styles.legendText, { color: theme.textMuted }]}>
              {t('Sets this week')}{' '}
              <Text style={{ color: theme.info, fontWeight: '700' }}>
                {t('{n} of {goal}', { n: week.sets, goal: WEEKLY_SET_GOAL })}
              </Text>
            </Text>
          </View>

          <View style={[styles.card, styles.weekCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.weekHeader}>
              <Text style={[styles.eyebrow, { color: theme.textMuted }]}>{t('THIS WEEK')}</Text>
              <Text style={[styles.small, { color: theme.info, fontWeight: '600' }]}>
                {week.restDays === 1 ? t('1 rest day') : t('{n} rest days', { n: week.restDays })}
              </Text>
            </View>
            <WeekStrip days={week.days} live={active !== null} />
          </View>

          {error && (
            <Text accessibilityLiveRegion="polite" style={[styles.message, { color: theme.danger }]}>
              {error}
            </Text>
          )}
        </View>
      </ScrollView>

      <View style={styles.bottom}>
        {/* While a workout runs, the start button becomes the "workout in progress" bar (design v2). */}
        {active ? (
          <InProgressBar workout={active} />
        ) : (
          <Pressable
            accessibilityHint={t('Starts a workout now. The clock starts and you choose exercises as you go.')}
            accessibilityRole="button"
            accessibilityState={{ busy: starting }}
            android_ripple={{ color: 'rgba(0,0,0,0.12)' }}
            disabled={starting}
            onPress={start}
            style={({ pressed }) => [styles.start, { backgroundColor: theme.accent }, pressed && styles.pressed]}>
            {starting ? (
              <ActivityIndicator color={theme.onAccent} />
            ) : (
              <>
                <Ionicons color={theme.onAccent} name="add" size={24} />
                <Text style={[styles.startLabel, { color: theme.onAccent }]}>{t('Start a new workout')}</Text>
              </>
            )}
          </Pressable>
        )}
        <TabBar current="home" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, paddingBottom: 12, flexGrow: 1 },
  column: { width: '100%', maxWidth: 560, alignSelf: 'center', gap: 14 },
  flex: { flex: 1 },
  eyebrow: { fontSize: 11, fontWeight: '600', letterSpacing: 1 },
  hello: { fontSize: 26, fontFamily: FONT.display, marginTop: 2 },
  card: { borderWidth: 1, borderRadius: RADIUS.tile },
  ringCard: { alignItems: 'center', paddingTop: 16, paddingBottom: 14, paddingHorizontal: 12, gap: 8 },
  legendText: { fontSize: 13 },
  banner: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: RADIUS.pill, paddingLeft: 14, overflow: 'hidden' },
  bannerMain: { flex: 1, minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8 },
  bannerText: { flex: 1, fontSize: 14, fontWeight: '600' },
  bannerClose: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  weekCard: { padding: 12, gap: 10 },
  weekHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4 },
  small: { fontSize: 12 },
  reminder: { padding: 16, gap: 10 },
  reminderTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  reminderTitle: { fontSize: 17, fontWeight: '700', flexShrink: 1 },
  reminderText: { fontSize: 15, lineHeight: 21 },
  reminderActions: { flexDirection: 'row', gap: 10, marginTop: 4 },
  bottom: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingBottom: 14, gap: 10 },
  start: {
    minHeight: 64,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    overflow: 'hidden',
  },
  startLabel: { fontSize: 20, fontFamily: FONT.display },
  message: { fontSize: 14, textAlign: 'center' },
  pressed: { opacity: 0.88 },
});
