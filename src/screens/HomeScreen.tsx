import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useApp } from '../AppContext';
import { PrimaryButton } from '../components';
import { clipForDate } from '../clips';
import { colors, font, radius, spacing, type } from '../theme';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return 'Still up';
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export function HomeScreen({
  onStart,
  onSettings,
}: {
  onStart: () => void;
  onSettings: () => void;
}) {
  const { profile, streak, streakCount, completedToday } = useApp();
  const clip = clipForDate();
  const name = profile?.name || 'champion';

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>{greeting()},</Text>
            <Text style={styles.name}>{name}</Text>
          </View>
          <Pressable onPress={onSettings} hitSlop={12} style={styles.gear}>
            <SymbolView
              name="gearshape.fill"
              size={20}
              tintColor={colors.textDim}
              type="hierarchical"
            />
          </Pressable>
        </View>

        <View style={styles.streakCard}>
          <View style={styles.streakTop}>
            <SymbolView
              name="flame.fill"
              size={28}
              tintColor={streakCount > 0 ? colors.ember : colors.textFaint}
            />
            <Text style={styles.streakNum}>{streakCount}</Text>
          </View>
          <Text style={styles.streakLabel}>day streak</Text>
          <View style={styles.statRow}>
            <Stat label="Best" value={streak.best} />
            <View style={styles.statDivider} />
            <Stat label="Total" value={streak.totalCompleted} />
          </View>
        </View>

        <View style={styles.todayCard}>
          <Text style={styles.todayKicker}>TODAY’S PUMP</Text>
          <Text style={styles.todayTitle}>{clip.title}</Text>
          {!!profile?.mission && (
            <Text style={styles.todayMission}>{profile.mission}</Text>
          )}
        </View>

        <View style={{ flex: 1, minHeight: spacing.xl }} />

        {completedToday ? (
          <View style={styles.doneWrap}>
            <SymbolView
              name="checkmark.circle.fill"
              size={40}
              tintColor={colors.success}
            />
            <Text style={styles.doneText}>
              You showed up today. Rest, then attack again tomorrow.
            </Text>
            <PrimaryButton label="Run it again" onPress={onStart} variant="ghost" />
          </View>
        ) : (
          <PrimaryButton label="Start the pump" onPress={onStart} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: spacing.md, paddingTop: spacing.sm, flexGrow: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.xs,
  },
  greeting: { color: colors.textDim, ...type.title2, fontWeight: font.regular },
  name: { color: colors.text, ...type.largeTitle },
  gear: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    alignItems: 'center',
    paddingVertical: spacing.xl,
    marginBottom: spacing.md,
  },
  streakTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  streakNum: {
    color: colors.text,
    fontSize: 72,
    fontWeight: font.black,
    lineHeight: 78,
    fontVariant: ['tabular-nums'],
  },
  streakLabel: {
    color: colors.textDim,
    fontSize: 17,
    fontWeight: font.semibold,
    marginTop: spacing.xs,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.lg,
    gap: spacing.xl,
  },
  statDivider: { width: 1, height: 28, backgroundColor: colors.border },
  stat: { alignItems: 'center', gap: 2 },
  statValue: { color: colors.text, ...type.title2 },
  statLabel: { color: colors.textDim, ...type.footnote },
  todayCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  todayKicker: {
    color: colors.ember,
    ...type.caption,
    fontWeight: font.bold,
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
  },
  todayTitle: { color: colors.text, ...type.title2 },
  todayMission: {
    color: colors.textDim,
    fontSize: 16,
    marginTop: spacing.sm,
    lineHeight: 22,
  },
  doneWrap: { alignItems: 'center', gap: spacing.md },
  doneText: {
    color: colors.textDim,
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
});
