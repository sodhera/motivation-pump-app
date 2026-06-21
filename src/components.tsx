import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { SymbolView } from 'expo-symbols';
import { Host } from '@expo/ui/swift-ui';
import { DatePicker } from '@expo/ui/swift-ui';
import { colors, font, radius, spacing, type } from './theme';

export function PrimaryButton({
  label,
  onPress,
  disabled,
  variant = 'solid',
  destructive,
  style,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'solid' | 'ghost';
  destructive?: boolean;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      onPress={() => {
        if (disabled) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
        onPress();
      }}
      style={({ pressed }) => [
        styles.btn,
        variant === 'solid' ? styles.btnSolid : styles.btnGhost,
        disabled && styles.btnDisabled,
        pressed && !disabled && styles.btnPressed,
        style,
      ]}
    >
      <Text
        style={[
          styles.btnLabel,
          variant === 'ghost' && { color: destructive ? colors.accent : colors.text },
          disabled && { color: colors.textFaint },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
  autoFocus,
  onSubmitEditing,
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  multiline?: boolean;
  autoFocus?: boolean;
  onSubmitEditing?: () => void;
}) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.inputMultiline]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textFaint}
        multiline={multiline}
        autoFocus={autoFocus}
        returnKeyType={onSubmitEditing ? 'done' : 'default'}
        onSubmitEditing={onSubmitEditing}
        blurOnSubmit={!multiline}
      />
    </View>
  );
}

export function GoalsEditor({
  label = 'What you’re fighting for',
  goals,
  onChange,
}: {
  label?: string;
  goals: string[];
  onChange: (goals: string[]) => void;
}) {
  const [draft, setDraft] = React.useState('');

  function add() {
    const t = draft.trim();
    if (!t) return;
    onChange([...goals, t]);
    setDraft('');
    Haptics.selectionAsync().catch(() => {});
  }

  function remove(i: number) {
    onChange(goals.filter((_, idx) => idx !== i));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }

  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {goals.map((g, i) => (
        <View key={`${g}-${i}`} style={styles.chip}>
          <Text style={styles.chipText}>{g}</Text>
          <Pressable onPress={() => remove(i)} hitSlop={10}>
            <SymbolView
              name="minus.circle.fill"
              size={22}
              tintColor={colors.textFaint}
              type="hierarchical"
            />
          </Pressable>
        </View>
      ))}
      <View style={styles.goalAddRow}>
        <TextInput
          style={[styles.input, { flex: 1 }]}
          value={draft}
          onChangeText={setDraft}
          placeholder="e.g. Build a company that outlives me"
          placeholderTextColor={colors.textFaint}
          returnKeyType="done"
          onSubmitEditing={add}
          blurOnSubmit={false}
        />
        <Pressable onPress={add} hitSlop={8} disabled={!draft.trim()}>
          <SymbolView
            name="plus.circle.fill"
            size={30}
            tintColor={draft.trim() ? colors.accent : colors.textFaint}
          />
        </Pressable>
      </View>
    </View>
  );
}

export function TimePicker({
  label = 'Wake time',
  value,
  onChange,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [h, m] = value.split(':').map(Number);
  const date = React.useMemo(() => {
    const d = new Date();
    d.setHours(isNaN(h) ? 6 : h, isNaN(m) ? 30 : m, 0, 0);
    return d;
  }, [value]);

  return (
    <View style={styles.fieldWrap}>
      <View style={styles.timeRow}>
        <Text style={styles.timeLabel}>{label}</Text>
        <Host matchContents style={styles.timeHost}>
          <DatePicker
            displayedComponents={['hourAndMinute']}
            selection={date}
            onDateChange={(d) => {
              const hh = String(d.getHours()).padStart(2, '0');
              const mm = String(d.getMinutes()).padStart(2, '0');
              onChange(`${hh}:${mm}`);
            }}
          />
        </Host>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 50,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  btnSolid: { backgroundColor: colors.accent },
  btnGhost: { backgroundColor: colors.surface },
  btnDisabled: { backgroundColor: colors.surface },
  btnPressed: { opacity: 0.6 },
  btnLabel: {
    color: '#fff',
    fontSize: 17,
    fontWeight: font.semibold,
  },
  fieldWrap: { marginBottom: spacing.lg },
  fieldLabel: {
    color: colors.textDim,
    ...type.footnote,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 13,
    color: colors.text,
    fontSize: 17,
  },
  inputMultiline: { minHeight: 88, textAlignVertical: 'top', paddingTop: 13 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 13,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  chipText: { color: colors.text, fontSize: 17, flex: 1 },
  goalAddRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    minHeight: 50,
  },
  timeLabel: { color: colors.text, fontSize: 17 },
  timeHost: { minWidth: 96 },
});
