import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useApp } from './src/AppContext';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { RitualScreen } from './src/screens/RitualScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { colors } from './src/theme';

type Screen = 'home' | 'ritual' | 'settings';

function Root() {
  const { ready, profile } = useApp();
  const [screen, setScreen] = useState<Screen>('home');

  if (!ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  if (!profile) {
    return <OnboardingScreen />;
  }

  if (screen === 'ritual') {
    return <RitualScreen onDone={() => setScreen('home')} />;
  }

  if (screen === 'settings') {
    return <SettingsScreen onClose={() => setScreen('home')} />;
  }

  return (
    <HomeScreen
      onStart={() => setScreen('ritual')}
      onSettings={() => setScreen('settings')}
    />
  );
}

export default function App() {
  return (
    <AppProvider>
      <StatusBar style="light" />
      <Root />
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
