import React, { useState } from 'react';
import { Platform, StyleSheet, Switch, Text, View } from 'react-native';
import { DeviceActivitySelectionViewPersisted } from 'react-native-device-activity';
import { SymbolView } from 'expo-symbols';
import { PrimaryButton } from './components';
import * as lock from './lock';
import { colors, font, radius, spacing, type } from './theme';

// Configures the real phone lock: Screen Time permission + which apps to shield.
// `enabled` is the user's toggle (persisted on the profile); `onEnabledChange`
// flips it. `onConfigured` is called after permission/selection changes so the
// caller can (re)schedule the daily lock and re-assert the shield.
export function LockSetup({
  enabled,
  onEnabledChange,
  onConfigured,
}: {
  enabled: boolean;
  onEnabledChange: (next: boolean) => void;
  onConfigured: () => void;
}) {
  const supported = lock.isSupported();
  const [status, setStatus] = useState(() => lock.getStatus());
  const [hasSelection, setHasSelection] = useState(() => lock.hasSelection());
  const authorized = status === 2;

  async function grant() {
    const ok = await lock.requestAccess();
    setStatus(lock.getStatus());
    if (ok) onConfigured();
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.toggleRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>Lock my phone until I pump</Text>
          <Text style={styles.sub}>
            Every morning, the apps you pick stay blocked until you finish the
            pump.
          </Text>
        </View>
        <Switch
          value={enabled}
          onValueChange={onEnabledChange}
          trackColor={{ true: colors.accent, false: colors.surfaceHi }}
          ios_backgroundColor={colors.surfaceHi}
        />
      </View>

      {enabled && !supported && (
        <Text style={styles.note}>
          App blocking only works on a real iPhone (iOS 16.4+). It’s disabled in
          the simulator.
        </Text>
      )}

      {enabled && supported && !authorized && (
        <View style={styles.step}>
          <Text style={styles.note}>
            {status === 1
              ? 'Screen Time access was denied. Enable it in Settings → Screen Time, then grant again.'
              : 'First, allow Motivation Pump to manage Screen Time.'}
          </Text>
          <PrimaryButton label="GRANT SCREEN TIME ACCESS" onPress={grant} />
        </View>
      )}

      {enabled && supported && authorized && (
        <View style={styles.step}>
          <Text style={styles.note}>
            Pick the apps to block each morning. Tap below to choose.
          </Text>
          <View style={styles.pickerCard}>
            <DeviceActivitySelectionViewPersisted
              familyActivitySelectionId={lock.SELECTION_ID}
              style={styles.picker}
              headerText="Block these until the pump is done"
              onSelectionChange={() => {
                setHasSelection(lock.hasSelection());
                onConfigured();
              }}
            />
          </View>
          <View style={styles.statusLine}>
            <SymbolView
              name={hasSelection ? 'checkmark.circle.fill' : 'exclamationmark.triangle.fill'}
              size={16}
              tintColor={hasSelection ? colors.success : colors.ember}
            />
            <Text style={styles.statusText}>
              {hasSelection
                ? 'Apps selected — the lock is armed.'
                : 'No apps selected yet — nothing will be blocked.'}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.lg },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  label: { color: colors.text, fontSize: 17 },
  sub: { color: colors.textDim, ...type.footnote, marginTop: 2, lineHeight: 18 },
  step: { marginTop: spacing.md, gap: spacing.md },
  note: { color: colors.textDim, fontSize: 14, lineHeight: 20 },
  pickerCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  picker:
    Platform.OS === 'ios' ? { height: 320, width: '100%' } : { height: 0 },
  statusLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusText: {
    color: colors.textDim,
    fontSize: 14,
    flex: 1,
  },
});
