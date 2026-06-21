import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  BackHandler,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { SymbolView } from 'expo-symbols';
import { useAudioPlayer } from 'expo-audio';
import { useApp } from '../AppContext';
import { PrimaryButton } from '../components';
import {
  clipDurationMs,
  clipForDate,
  personalizeLines,
} from '../clips';
import { defaultProfile } from '../storage';
import { colors, font, spacing } from '../theme';

export function RitualScreen({ onDone }: { onDone: () => void }) {
  const { profile, markComplete } = useApp();
  const { width } = useWindowDimensions();

  const clip = useMemo(() => clipForDate(), []);
  const lines = useMemo(
    () => personalizeLines(clip, profile ?? defaultProfile),
    [clip, profile]
  );
  const totalMs = useMemo(() => clipDurationMs(lines), [lines]);

  const player = useAudioPlayer(clip.audio);

  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const fade = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Block Android hardware back so the ritual can't be skipped until done.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => !finished);
    return () => sub.remove();
  }, [finished]);

  // Start playback (if a real recording exists) and run the progress bar.
  useEffect(() => {
    if (clip.audio) {
      try {
        player.play();
      } catch {}
    }
    Animated.timing(progress, {
      toValue: 1,
      duration: totalMs,
      useNativeDriver: false,
    }).start();
    return () => {
      timers.current.forEach(clearTimeout);
      if (clip.audio) {
        try {
          player.pause();
        } catch {}
      }
    };
  }, []);

  // Step through the lines on their individual holds, fading each in.
  useEffect(() => {
    let elapsed = 0;
    lines.forEach((line, i) => {
      const t = setTimeout(() => {
        setIndex(i);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        fade.setValue(0);
        Animated.timing(fade, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }).start();
      }, elapsed);
      timers.current.push(t);
      elapsed += line.hold;
    });
    const end = setTimeout(async () => {
      setFinished(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
      await markComplete();
    }, elapsed);
    timers.current.push(end);
  }, [lines]);

  const barWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, width - spacing.lg * 2],
  });

  return (
    <View style={styles.root}>
      <StatusBar hidden />
      <SafeAreaView style={styles.safe}>
        <View style={styles.barTrack}>
          <Animated.View style={[styles.barFill, { width: barWidth }]} />
        </View>

        <View style={styles.center}>
          {!finished ? (
            <Animated.Text style={[styles.line, { opacity: fade }]}>
              {lines[index]?.text}
            </Animated.Text>
          ) : (
            <View style={styles.finishWrap}>
              <SymbolView name="bolt.fill" size={52} tintColor={colors.accent} />
              <Text style={styles.finishTitle}>Now go take it.</Text>
              <Text style={styles.finishSub}>
                The pump is done. Your day starts the second you put this down.
              </Text>
            </View>
          )}
        </View>

        <View style={styles.footer}>
          {finished ? (
            <PrimaryButton label="I’m ready" onPress={onDone} />
          ) : (
            <View style={styles.lockHintRow}>
              <SymbolView name="lock.fill" size={13} tintColor={colors.textFaint} />
              <Text style={styles.lockHint}>Listen first · phone locked</Text>
            </View>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  safe: { flex: 1 },
  barTrack: {
    height: 4,
    backgroundColor: colors.surfaceHi,
    borderRadius: 2,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    overflow: 'hidden',
  },
  barFill: { height: 4, backgroundColor: colors.accent, borderRadius: 2 },
  center: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  line: {
    color: colors.text,
    fontSize: 40,
    lineHeight: 48,
    fontWeight: font.black,
    textAlign: 'center',
  },
  finishWrap: { alignItems: 'center', gap: spacing.md },
  finishTitle: {
    color: colors.accent,
    fontSize: 40,
    fontWeight: font.black,
    textAlign: 'center',
  },
  finishSub: {
    color: colors.textDim,
    fontSize: 17,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: spacing.md,
  },
  footer: { padding: spacing.lg, minHeight: 90, justifyContent: 'center' },
  lockHintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  lockHint: {
    color: colors.textFaint,
    fontSize: 13,
    fontWeight: font.semibold,
    textAlign: 'center',
  },
});
