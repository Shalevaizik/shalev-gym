import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import type { ParsedSet, WeightUnit } from '@/domain/exerciseLog';
import { t } from '@/i18n/core';

import { haptic } from './haptics';
import { FONT, RADIUS, useTheme } from './theme';

type Props = {
  // What the exercise measures: reps (with a weight), or time (seconds; minutes on a cardio machine).
  measure: 'reps' | 'time';
  cardio: boolean;
  // The last set, to start from; null for the first set.
  last: ParsedSet | null;
  setNumber: number;
  onSave: (set: ParsedSet) => void;
  onCancel: () => void;
};

const read = (text: string): number | null => {
  const value = Number(text.replace(',', '.'));
  return text.trim() === '' || !Number.isFinite(value) || value < 0 ? null : value;
};
const show = (n: number | null | undefined) => (n == null ? '' : String(Math.round(n * 100) / 100));

// Adding a set by hand (IDEAS 2026-11-30): tapping the "next" set tile opens this small pad,
// filled in with the last set. Adjust with the buttons or type (with a decimal point, e.g. 22.5 kg)
// and save. It replaces the always-visible text box for typing sets.
export function QuickSet({ measure, cardio, last, setNumber, onSave, onCancel }: Props) {
  const theme = useTheme();
  const unit: WeightUnit = last?.unit ?? 'kg';
  const [weight, setWeight] = useState(show(last?.weight));
  const [reps, setReps] = useState(show(last?.reps));
  const [time, setTime] = useState(show(last?.durationS != null ? (cardio ? last.durationS / 60 : last.durationS) : null));

  const timed = measure === 'time';
  const weightValue = read(weight);
  const repsValue = read(reps);
  const timeValue = read(time);
  const ready = timed ? timeValue !== null && timeValue > 0 : repsValue !== null && repsValue > 0 && Number.isInteger(repsValue);

  const step = (value: string, by: number, set: (v: string) => void, min = 0) => {
    haptic.select();
    set(show(Math.max(min, (read(value) ?? 0) + by)));
  };

  function save() {
    if (!ready) return;
    haptic.success();
    onSave({
      weight: cardio ? null : weightValue,
      unit: cardio || weightValue === null ? null : unit,
      reps: timed ? null : repsValue,
      toFailure: false,
      ...(timed && timeValue !== null && { durationS: Math.round(cardio ? timeValue * 60 : timeValue) }),
    });
  }

  const field = (
    label: string,
    value: string,
    onChange: (v: string) => void,
    stepBy: number,
    suffix: string,
    decimal: boolean,
  ) => (
    <View style={styles.field}>
      <Text style={[styles.label, { color: theme.textMuted }]}>{label}</Text>
      <View style={styles.stepper}>
        <Pressable
          accessibilityLabel={t('{label} minus {n}', { label, n: stepBy })}
          accessibilityRole="button"
          onPress={() => step(value, -stepBy, onChange)}
          style={({ pressed }) => [styles.stepButton, { borderColor: theme.border, backgroundColor: theme.surfaceStrong }, pressed && styles.pressed]}>
          <Ionicons color={theme.text} name="remove" size={20} />
        </Pressable>
        <View style={[styles.inputBox, { borderColor: theme.border, backgroundColor: theme.background }]}>
          <TextInput
            accessibilityLabel={label}
            inputMode={decimal ? 'decimal' : 'numeric'}
            keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
            maxLength={6}
            onChangeText={onChange}
            onSubmitEditing={save}
            placeholder="—"
            placeholderTextColor={theme.textMuted}
            selectTextOnFocus
            style={[styles.input, { color: theme.text }]}
            value={value}
          />
          {suffix ? <Text style={[styles.suffix, { color: theme.textMuted }]}>{suffix}</Text> : null}
        </View>
        <Pressable
          accessibilityLabel={t('{label} plus {n}', { label, n: stepBy })}
          accessibilityRole="button"
          onPress={() => step(value, stepBy, onChange)}
          style={({ pressed }) => [styles.stepButton, { borderColor: theme.border, backgroundColor: theme.surfaceStrong }, pressed && styles.pressed]}>
          <Ionicons color={theme.text} name="add" size={20} />
        </Pressable>
      </View>
    </View>
  );

  return (
    <View accessibilityViewIsModal style={[styles.card, { backgroundColor: theme.panel, borderColor: theme.accent }]}>
      <View style={styles.head}>
        <Text style={[styles.title, { color: theme.text }]}>{t('Add set {n}', { n: setNumber })}</Text>
        <Pressable accessibilityLabel={t('Cancel')} accessibilityRole="button" hitSlop={10} onPress={onCancel} style={styles.close}>
          <Ionicons color={theme.textMuted} name="close" size={22} />
        </Pressable>
      </View>
      {!cardio && field(t('Weight'), weight, setWeight, 2.5, unit, true)}
      {timed
        ? field(cardio ? t('Time') : t('Hold'), time, setTime, cardio ? 1 : 5, cardio ? 'min' : 's', cardio)
        : field(t('Reps'), reps, setReps, 1, '', false)}
      {!cardio && !timed && (
        <Text style={[styles.note, { color: theme.textMuted }]}>{t('Leave the weight empty for bodyweight.')}</Text>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !ready }}
        disabled={!ready}
        onPress={save}
        style={({ pressed }) => [styles.save, { backgroundColor: theme.accent }, !ready && styles.disabled, pressed && styles.pressed]}>
        <Ionicons color={theme.onAccent} name="checkmark" size={22} />
        <Text style={[styles.saveText, { color: theme.onAccent }]}>{t('Save set')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1.5, borderRadius: RADIUS.tile, padding: 14, gap: 10 },
  head: { flexDirection: 'row', alignItems: 'center' },
  title: { flex: 1, fontSize: 18, fontFamily: FONT.display },
  close: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  field: { gap: 4 },
  label: { fontSize: 12, fontWeight: '600', letterSpacing: 0.6 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepButton: { width: 48, height: 48, borderWidth: 1, borderRadius: RADIUS.small, alignItems: 'center', justifyContent: 'center' },
  inputBox: { flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: RADIUS.small, paddingHorizontal: 12 },
  input: { flex: 1, minWidth: 0, fontSize: 22, fontFamily: FONT.display, textAlign: 'center', paddingVertical: 6 },
  suffix: { fontSize: 15 },
  note: { fontSize: 12 },
  save: { minHeight: 52, borderRadius: RADIUS.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  saveText: { fontSize: 18, fontFamily: FONT.display },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.8 },
});
