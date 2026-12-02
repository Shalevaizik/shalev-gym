import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/auth/AuthProvider';
import { listBodyWeights, loadTraining, markSummarySeen } from '@/data/analysisRepo';
import { monthlySummary, monthsWithWorkouts } from '@/domain/monthly';
import { GROUPS, LEVELS, TARGETS, groupOf, type DetailMuscle, type MuscleGroup } from '@/domain/muscles';
import { formatMonth, monthKey, shiftMonth, type BodyWeightEntry, type TrainingWorkout } from '@/domain/training';
import { getProfile } from '@/data/profileRepo';
import type { Sex } from '@/domain/profile';
import { count, exerciseName, t } from '@/i18n/core';
import { muscleName } from '@/i18n/names';
import { BodyMap, levelColor } from '@/ui/BodyMap';
import { InProgressBar } from '@/ui/InProgressBar';
import { TabBar } from '@/ui/TabBar';
import { FONT, RADIUS, type Theme, useTheme } from '@/ui/theme';

const LEVEL_LABEL = Object.fromEntries(LEVELS.map((l) => [l.level, l.label]));
// What the trainer tapped: a group in the list, or one muscle on the body or in an open group.
type Picked = { group: MuscleGroup } | { muscle: DetailMuscle };

// The monthly summary (requirements 12, 13 and 19), opening with the body heat map.
export default function Monthly() {
  const params = useLocalSearchParams<{ month?: string }>();
  const db = useSQLiteContext();
  const { user } = useAuth();
  const theme = useTheme();
  const [data, setData] = useState<{ workouts: TrainingWorkout[]; weights: BodyWeightEntry[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [sex, setSex] = useState<Sex | null>(null);
  const userId = user?.id;
  const now = useMemo(() => new Date(), []);
  const thisMonth = monthKey(now);

  useFocusEffect(
    useCallback(() => {
      if (!userId) return;
      let cancelled = false;
      Promise.all([loadTraining(db, userId), listBodyWeights(db, userId)])
        .then(([workouts, weights]) => !cancelled && setData({ workouts, weights }))
        .catch(() => !cancelled && setError(t('Your workouts could not be loaded.')));
      getProfile(db, userId)
        .then((profile) => !cancelled && setSex(profile.sex))
        .catch(() => undefined);
      return () => {
        cancelled = true;
      };
    }, [db, userId]),
  );

  // Without a month in the link: this month if it has workouts, else the latest one that does.
  const month = useMemo(() => {
    if (params.month && /^\d{4}-\d{2}$/.test(params.month)) return params.month;
    if (!data) return thisMonth;
    const months = monthsWithWorkouts(data.workouts);
    return months.includes(thisMonth) ? thisMonth : (months[0] ?? thisMonth);
  }, [params.month, data, thisMonth]);

  const summary = useMemo(
    () => (data ? monthlySummary(month, data.workouts, data.weights, now) : null),
    [data, month, now],
  );

  // Opening a finished month's summary means it no longer needs announcing (requirement 12).
  useFocusEffect(
    useCallback(() => {
      if (userId && month < thisMonth) markSummarySeen(db, userId, month, new Date()).catch(() => undefined);
    }, [db, userId, month, thisMonth]),
  );

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={{ color: theme.danger, fontSize: 16 }}>{error}</Text>
      </View>
    );
  }
  if (!summary) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={theme.analyse} />
      </View>
    );
  }

  const levels = new Map(summary.muscles.map((m) => [m.muscle, m.level]));
  // Until something is tapped, the most worked group is shown.
  const selected: Picked = picked ?? { group: summary.mostWorked[0] ?? 'Chest' };
  const openGroup: MuscleGroup = 'group' in selected ? selected.group : groupOf(selected.muscle);
  const groupDetail = summary.groups.find((g) => g.group === openGroup)!;
  const muscleDetail = 'muscle' in selected ? summary.muscles.find((m) => m.muscle === selected.muscle)! : null;
  const detail = muscleDetail ?? groupDetail;
  const detailName = muscleDetail ? muscleName(muscleDetail.muscle) : muscleName(groupDetail.group);
  const isSelected = (muscle: DetailMuscle) =>
    'muscle' in selected ? selected.muscle === muscle : (GROUPS[selected.group] as readonly DetailMuscle[]).includes(muscle);
  const bar = (fill: number, color: string) => (
    <View style={[styles.track, { backgroundColor: theme.surfaceStrong }]}>
      <View style={[styles.fill, { width: `${Math.max(3, Math.round(fill * 100))}%`, backgroundColor: color }]} />
    </View>
  );
  const goTo = (target: string) => {
    setPicked(null);
    router.setParams({ month: target });
  };

  const arrowStyle = (off: boolean) => [
    styles.arrow,
    { borderColor: off ? theme.surfaceStrong : theme.border, backgroundColor: off ? 'transparent' : theme.surface },
  ];

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
    <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic">
      <View style={styles.column}>
        <View style={styles.monthRow}>
          <Pressable
            accessibilityLabel={t('Previous month')}
            accessibilityRole="button"
            onPress={() => goTo(shiftMonth(month, -1))}
            style={arrowStyle(false)}>
            <Ionicons color={theme.text} name="chevron-back" size={22} />
          </Pressable>
          <View style={styles.monthTitle}>
            <Text accessibilityRole="header" style={[styles.month, { color: theme.text }]}>
              {formatMonth(month)}
            </Text>
            {month === thisMonth && <Text style={[styles.soFar, { color: theme.textMuted }]}>{t('so far')}</Text>}
          </View>
          <Pressable
            accessibilityLabel={t('Next month')}
            accessibilityRole="button"
            accessibilityState={{ disabled: month >= thisMonth }}
            disabled={month >= thisMonth}
            onPress={() => goTo(shiftMonth(month, 1))}
            style={arrowStyle(month >= thisMonth)}>
            <Ionicons color={month >= thisMonth ? '#5C636E' : theme.text} name="chevron-forward" size={22} />
          </Pressable>
        </View>

        {/* Big numbers first (design v2): workouts, sets, records; records in violet (information). */}
        <View style={styles.tiles}>
          <StatTile label={t('WORKOUTS')} theme={theme} value={summary.workouts} />
          <StatTile label={t('SETS')} theme={theme} value={summary.totalSets} />
          <StatTile color={theme.info} label={t('RECORDS')} theme={theme} value={summary.records.length} />
        </View>

        {/* The body on its own tile, so the grey of untracked parts stands off the background. */}
        <View style={[styles.card, styles.bodyCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <BodyMap
            colorOf={(muscle) => levelColor(theme, levels.get(muscle) ?? 'neglected')}
            isSelected={isSelected}
            // A finger can't reliably pick a small muscle on the drawing: select its group, whose
            // muscles open in the list below.
            onSelect={(muscle) => setPicked({ group: groupOf(muscle) })}
            sex={sex}
          />

        <View style={styles.legend}>
          {LEVELS.map((l) => (
            <View key={l.level} style={styles.legendItem}>
              <View style={[styles.swatch, { backgroundColor: levelColor(theme, l.level), borderColor: theme.border }]} />
              <Text numberOfLines={2} style={[styles.legendText, { color: theme.text }]}>
                {t(l.label)} <Text style={{ color: theme.textMuted, fontWeight: '400' }}>· {t(l.detail)}</Text>
              </Text>
            </View>
          ))}
        </View>
        </View>

        <View
          accessibilityLiveRegion="polite"
          style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.detailHead}>
            <View style={[styles.swatchLarge, { backgroundColor: levelColor(theme, detail.level), borderColor: theme.border }]} />
            <Text style={[styles.cardTitle, styles.flex, { color: theme.text }]}>
              {detailName}
              {muscleDetail && <Text style={[styles.small, { color: theme.textMuted }]}>{'  '}{muscleName(openGroup)}</Text>}
            </Text>
            <Text style={[styles.levelText, { color: theme.textMuted }]}>{t(LEVEL_LABEL[detail.level])}</Text>
          </View>
          <Text style={[styles.body, { color: theme.text }]}>
            {t('{perWeek} sets a week · {sets} sets in {workouts}', {
              perWeek: detail.perWeek,
              sets: detail.sets,
              workouts: count(detail.workouts, 'workout'),
            })}
            {detail.volumeKg > 0 ? ` · ${detail.volumeKg.toLocaleString('en-GB')} kg` : ''}
          </Text>
          {muscleDetail && (
            <Text style={[styles.small, { color: theme.textMuted }]}>
              {t('Target for this muscle: {from}–{to} sets a week to grow.', {
                from: TARGETS[muscleDetail.muscle].grow,
                to: TARGETS[muscleDetail.muscle].over,
              })}
            </Text>
          )}
          <Text style={[styles.body, { color: theme.textMuted }]}>
            {detail.topExercises.length > 0
              ? t('Top exercises: {list}', {
                  list: detail.topExercises.map((e) => `${exerciseName(e.name)} (${e.sets})`).join(', '),
                })
              : detail.sets > 0
                ? t('Worked only as a helper muscle this month.')
                : t('Not trained this month.')}
          </Text>
        </View>

        {/* Requirement 25d–f: six groups, each with its sets a week; tapping one opens its muscles. */}
        <Section aside={t('sets a week')} theme={theme} title={t('Muscle groups')}>
          {summary.groups.map((g) => {
            const open = g.group === openGroup;
            return (
              <View key={g.group}>
                <Pressable
                  accessibilityHint={open ? undefined : t('Shows its muscles')}
                  accessibilityLabel={t('{muscle}: {perWeek} sets a week, {level}', {
                    muscle: muscleName(g.group),
                    perWeek: g.perWeek,
                    level: t(LEVEL_LABEL[g.level]),
                  })}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: open, selected: 'group' in selected && selected.group === g.group }}
                  onPress={() => setPicked({ group: g.group })}
                  style={({ pressed }) => [styles.muscleRow, pressed && styles.pressed]}>
                  <Ionicons color={theme.textMuted} name={open ? 'chevron-down' : 'chevron-forward'} size={16} />
                  <Text numberOfLines={1} style={[styles.groupName, { color: theme.text }, open && styles.bold]}>
                    {muscleName(g.group)}
                  </Text>
                  {bar(g.fill, levelColor(theme, g.level))}
                  <Text style={[styles.muscleValue, { color: theme.text }]}>{g.perWeek}</Text>
                </Pressable>
                {open &&
                  g.muscles.length > 1 &&
                  g.muscles.map((m) => (
                    <Pressable
                      key={m.muscle}
                      accessibilityLabel={t('{muscle}: {perWeek} sets a week, {level}', {
                        muscle: muscleName(m.muscle),
                        perWeek: m.perWeek,
                        level: t(LEVEL_LABEL[m.level]),
                      })}
                      accessibilityRole="button"
                      accessibilityState={{ selected: 'muscle' in selected && selected.muscle === m.muscle }}
                      onPress={() => setPicked({ muscle: m.muscle })}
                      style={({ pressed }) => [styles.muscleRow, styles.subRow, pressed && styles.pressed]}>
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.muscleName,
                          { color: theme.textMuted },
                          'muscle' in selected && selected.muscle === m.muscle && [styles.bold, { color: theme.text }],
                        ]}>
                        {muscleName(m.muscle)}
                      </Text>
                      {bar(m.fill, levelColor(theme, m.level))}
                      <Text style={[styles.muscleValue, { color: theme.textMuted }]}>{m.perWeek}</Text>
                    </Pressable>
                  ))}
              </View>
            );
          })}
          <Text style={[styles.small, { color: theme.textMuted }]}>
            {t('Helper muscles count half. Each muscle has its own target: small ones like side delts need fewer sets than big ones like quads.')}
          </Text>
        </Section>

        <Section theme={theme} title={t('Workout type')}>
          <Text style={[styles.body, { color: theme.text }]}>{summary.split ? t(summary.split) : t('No workouts yet')}</Text>
        </Section>

        <Section theme={theme} title={t('Achievements')}>
          {summary.records.length === 0 && !summary.mostRepeated && (
            <Text style={[styles.body, { color: theme.textMuted }]}>{t('No records this month yet.')}</Text>
          )}
          {summary.records.map((r) => (
            <View key={r.exercise + r.kind} style={styles.bullet}>
              <Ionicons color={theme.info} name="trophy" size={18} />
              <Text style={[styles.body, styles.flex, { color: theme.text }]}>
                <Text style={styles.bold}>{exerciseName(r.exercise)}</Text> ·{' '}
                {r.kind === 'weight' ? t('weight record') : r.kind === 'reps' ? t('reps record') : t('time record')}: {r.text}
              </Text>
            </View>
          ))}
          {summary.mostRepeated && (
            <View style={styles.bullet}>
              <Ionicons color={theme.info} name="repeat" size={18} />
              <Text style={[styles.body, styles.flex, { color: theme.text }]}>
                {t('Most repeated:')} <Text style={styles.bold}>{exerciseName(summary.mostRepeated.name)}</Text>,{' '}
                {t('in {workouts}', { workouts: count(summary.mostRepeated.workouts, 'workout') })}
              </Text>
            </View>
          )}
        </Section>

        <Section theme={theme} title={t('Executive summary')}>
          <Text style={[styles.body, { color: theme.text }]}>
            <Text style={styles.bold}>{t('Most worked:')}</Text> {summary.mostWorked.map(muscleName).join(', ') || '—'}
          </Text>
          <Text style={[styles.body, { color: theme.text }]}>
            <Text style={styles.bold}>{t('Least worked:')}</Text> {summary.leastWorked.map(muscleName).join(', ')}
          </Text>
          <Text style={[styles.small, { color: theme.textMuted }]}>{t('Volume per muscle group is in the list above.')}</Text>
        </Section>

        {/* What to do next month: an action, so it's the one lime card on the screen (design v2). */}
        <View style={[styles.next, { backgroundColor: theme.accent }]}>
          <Text accessibilityRole="header" style={[styles.nextEyebrow, { color: theme.onAccent }]}>
            {t('NEXT MONTH')}
          </Text>
          <Text style={[styles.nextVerdict, { color: theme.onAccent }]}>{summary.verdict}</Text>
          {summary.focus.map((line) => (
            <View key={line} style={styles.bullet}>
              <Ionicons color={theme.onAccent} name="arrow-forward-circle" size={18} />
              <Text style={[styles.body, styles.flex, { color: theme.onAccent }]}>{line}</Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
    <View style={styles.bottom}>
      <InProgressBar />
      <TabBar current="analyse" />
    </View>
    </View>
  );
}

function StatTile({ label, value, color, theme }: { label: string; value: number; color?: string; theme: Theme }) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={[styles.tile, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <Text style={[styles.tileLabel, { color: theme.textMuted }]}>{label}</Text>
      <Text style={[styles.tileValue, { color: color ?? theme.text }]}>{value.toLocaleString('en-GB')}</Text>
    </View>
  );
}

function Section({ title, aside, theme, children }: { title: string; aside?: string; theme: Theme; children: React.ReactNode }) {
  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={styles.sectionHead}>
        <Text accessibilityRole="header" style={[styles.cardTitle, styles.flex, { color: theme.text }]}>
          {title}
        </Text>
        {aside && <Text style={[styles.small, { color: theme.textMuted }]}>{aside}</Text>}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 20, paddingBottom: 20, flexGrow: 1 },
  column: { width: '100%', maxWidth: 560, alignSelf: 'center', gap: 14 },
  bottom: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingBottom: 14, gap: 10 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { width: 44, height: 44, borderRadius: RADIUS.small, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  monthTitle: { alignItems: 'center' },
  month: { fontSize: 24, fontFamily: FONT.display },
  soFar: { fontSize: 12 },
  tiles: { flexDirection: 'row', gap: 8 },
  tile: { flex: 1, borderWidth: 1, borderRadius: RADIUS.tile, padding: 12 },
  tileLabel: { fontSize: 11, fontWeight: '600', letterSpacing: 0.9 },
  tileValue: { fontSize: 30, fontFamily: FONT.display, marginTop: 4 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 6, columnGap: 10 },
  legendItem: { width: '47%', flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 16, height: 16, borderRadius: 4, borderWidth: StyleSheet.hairlineWidth },
  swatchLarge: { width: 20, height: 20, borderRadius: 5, borderWidth: StyleSheet.hairlineWidth },
  legendText: { flex: 1, fontSize: 12, fontWeight: '600' },
  card: { borderWidth: 1, borderRadius: RADIUS.tile, padding: 16, gap: 8 },
  bodyCard: { paddingHorizontal: 10, paddingTop: 14, gap: 12 },
  detailHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 18, fontWeight: '700' },
  levelText: { fontSize: 15, marginLeft: 'auto' },
  body: { fontSize: 15, lineHeight: 22 },
  small: { fontSize: 13, lineHeight: 18 },
  bold: { fontWeight: '700' },
  flex: { flex: 1 },
  bullet: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  muscleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 32 },
  groupName: { width: 84, fontSize: 15 },
  muscleName: { width: 98, fontSize: 13 },
  subRow: { paddingLeft: 26, minHeight: 30 },
  track: { flex: 1, height: 10, borderRadius: 5, overflow: 'hidden' },
  fill: { height: 10, borderRadius: 5 },
  muscleValue: { width: 28, fontSize: 14, textAlign: 'right', fontVariant: ['tabular-nums'] },
  next: { borderRadius: RADIUS.tile, padding: 16, gap: 8 },
  nextEyebrow: { fontSize: 12, fontWeight: '700', letterSpacing: 0.9, opacity: 0.75 },
  nextVerdict: { fontSize: 19, lineHeight: 24, fontFamily: FONT.display },
  pressed: { opacity: 0.6 },
});
