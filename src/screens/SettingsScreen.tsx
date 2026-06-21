import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native';
import { useApp } from '../AppContext';
import { Field, GoalsEditor, PrimaryButton, TimePicker } from '../components';
import { LockSetup } from '../LockSetup';
import { defaultProfile } from '../storage';
import * as lock from '../lock';
import { colors, font, radius, spacing, type } from '../theme';

export function SettingsScreen({ onClose }: { onClose: () => void }) {
  const { profile, setProfile, syncLock } = useApp();
  const p = profile ?? defaultProfile;

  const [name, setName] = useState(p.name);
  const [goals, setGoals] = useState<string[]>(p.goals);
  const [mission, setMission] = useState(p.mission);
  const [wakeTime, setWakeTime] = useState(p.wakeTime);
  const [notify, setNotify] = useState(p.notificationsEnabled);
  const [lockEnabled, setLockEnabled] = useState(p.lockEnabled);
  const [saving, setSaving] = useState(false);

  const canSave = name.trim().length > 0 && goals.length > 0;

  async function save() {
    if (!canSave || saving) return;
    setSaving(true);
    await setProfile({
      name: name.trim(),
      goals,
      mission: mission.trim(),
      wakeTime,
      notificationsEnabled: notify,
      lockEnabled,
    });
    onClose();
  }

  // Persist a lock-config change immediately so granting permission / picking
  // apps takes effect without waiting for the Save button.
  async function persistLock(next: boolean) {
    setLockEnabled(next);
    await setProfile({
      name: name.trim() || p.name,
      goals: goals.length ? goals : p.goals,
      mission: mission.trim(),
      wakeTime,
      notificationsEnabled: notify,
      lockEnabled: next,
    });
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.navBar}>
          <View style={styles.navSide} />
          <Text style={styles.navTitle}>Settings</Text>
          <Pressable onPress={onClose} hitSlop={12} style={[styles.navSide, styles.navRight]}>
            <Text style={styles.done}>Done</Text>
          </Pressable>
        </View>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <SectionHeader>You</SectionHeader>
          <Field label="Name" value={name} onChangeText={setName} placeholder="Your name" />
          <GoalsEditor goals={goals} onChange={setGoals} />
          <Field
            label="Today’s mission"
            value={mission}
            onChangeText={setMission}
            placeholder="The single battle in front of you"
            multiline
          />

          <SectionHeader>Morning</SectionHeader>
          <TimePicker value={wakeTime} onChange={setWakeTime} />
          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.toggleLabel}>Reminder</Text>
              <Text style={styles.toggleSub}>Notify me at my wake time</Text>
            </View>
            <Switch
              value={notify}
              onValueChange={setNotify}
              trackColor={{ true: colors.accent, false: colors.surfaceHi }}
              ios_backgroundColor={colors.surfaceHi}
            />
          </View>

          <SectionHeader>Focus lock</SectionHeader>
          <LockSetup
            enabled={lockEnabled}
            onEnabledChange={persistLock}
            onConfigured={async () => {
              await lock.scheduleDailyLock(wakeTime);
              syncLock();
            }}
          />

          <PrimaryButton
            label={canSave ? 'Save' : 'Name + one goal required'}
            onPress={save}
            disabled={!canSave}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return <Text style={styles.sectionHeader}>{children}</Text>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    height: 44,
  },
  navSide: { width: 60 },
  navRight: { alignItems: 'flex-end' },
  navTitle: { color: colors.text, ...type.bodyEmph },
  done: { color: colors.accent, fontSize: 17, fontWeight: font.semibold },
  scroll: { padding: spacing.md, paddingBottom: spacing.xxl },
  sectionHeader: {
    color: colors.textDim,
    ...type.footnote,
    textTransform: 'uppercase',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    marginBottom: spacing.lg,
  },
  toggleLabel: { color: colors.text, fontSize: 17 },
  toggleSub: { color: colors.textDim, ...type.footnote, marginTop: 2 },
});
