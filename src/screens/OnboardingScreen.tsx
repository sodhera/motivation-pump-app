import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native';
import { useApp } from '../AppContext';
import { Field, GoalsEditor, PrimaryButton, TimePicker } from '../components';
import { LockSetup } from '../LockSetup';
import * as lock from '../lock';
import { defaultProfile } from '../storage';
import { colors, font, spacing, type } from '../theme';

export function OnboardingScreen() {
  const { setProfile } = useApp();
  const [name, setName] = useState('');
  const [goals, setGoals] = useState<string[]>([]);
  const [mission, setMission] = useState('');
  const [wakeTime, setWakeTime] = useState('06:30');
  const [lockEnabled, setLockEnabled] = useState(true);
  const [saving, setSaving] = useState(false);

  const canSubmit = name.trim().length > 0 && goals.length > 0;

  async function lockIn() {
    if (!canSubmit || saving) return;
    setSaving(true);
    await setProfile({
      ...defaultProfile,
      name: name.trim(),
      goals,
      mission: mission.trim(),
      wakeTime,
      notificationsEnabled: true,
      lockEnabled,
    });
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.kicker}>MOTIVATION PUMP</Text>
          <Text style={styles.title}>Build your morning weapon</Text>
          <Text style={styles.sub}>
            This is yours. The more honest you are now, the harder it hits at 6am.
          </Text>

          <View style={{ height: spacing.lg }} />

          <Field
            label="What should it call you?"
            value={name}
            onChangeText={setName}
            placeholder="Your name"
          />
          <GoalsEditor goals={goals} onChange={setGoals} />
          <Field
            label="Today’s one mission"
            value={mission}
            onChangeText={setMission}
            placeholder="The single battle in front of you"
            multiline
          />
          <Text style={styles.sectionLabel}>WAKE TIME</Text>
          <TimePicker label="Wake me at" value={wakeTime} onChange={setWakeTime} />

          <Text style={styles.sectionLabel}>FOCUS LOCK</Text>
          <Text style={styles.sectionIntro}>
            This is the whole point. Until you do the pump, your phone is dead
            weight — the apps you choose won’t open.
          </Text>
          <LockSetup
            enabled={lockEnabled}
            onEnabledChange={setLockEnabled}
            onConfigured={() => lock.scheduleDailyLock(wakeTime)}
          />

          <PrimaryButton
            label={canSubmit ? 'Lock it in' : 'Name + one goal to start'}
            onPress={lockIn}
            disabled={!canSubmit}
          />
          <Text style={styles.fine}>
            We’ll remind you each morning at your wake time. You can change all of
            this later.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: spacing.md, paddingTop: spacing.lg, paddingBottom: spacing.xxl },
  kicker: {
    color: colors.accent,
    ...type.footnote,
    fontWeight: font.bold,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  title: { color: colors.text, ...type.largeTitle, lineHeight: 40, marginLeft: spacing.xs },
  sub: {
    color: colors.textDim,
    fontSize: 16,
    marginTop: spacing.sm,
    marginLeft: spacing.xs,
    lineHeight: 22,
  },
  sectionLabel: {
    color: colors.textDim,
    ...type.footnote,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  sectionIntro: {
    color: colors.textDim,
    fontSize: 15,
    lineHeight: 21,
    marginBottom: spacing.md,
    marginLeft: spacing.xs,
  },
  fine: {
    color: colors.textFaint,
    ...type.footnote,
    textAlign: 'center',
    marginTop: spacing.md,
    lineHeight: 18,
  },
});
