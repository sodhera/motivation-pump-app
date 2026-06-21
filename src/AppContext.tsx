import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState as RNAppState } from 'react-native';
import {
  Profile,
  StreakState,
  completeRitual,
  defaultStreak,
  effectiveStreak,
  isCompletedToday,
  loadProfile,
  loadStreak,
  saveProfile,
} from './storage';
import {
  cancelReminders,
  ensurePermissions,
  scheduleDailyReminder,
} from './notifications';
import * as lock from './lock';

type AppState = {
  ready: boolean;
  profile: Profile | null;
  streak: StreakState;
  streakCount: number;
  completedToday: boolean;
  setProfile: (profile: Profile) => Promise<void>;
  markComplete: () => Promise<void>;
  // Re-evaluate whether the shield should be up right now. Call when the app
  // returns to the foreground or after the lock is configured.
  syncLock: () => void;
};

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [profile, setProfileState] = useState<Profile | null>(null);
  const [streak, setStreak] = useState<StreakState>(defaultStreak);

  // Latest values for use inside event listeners that would otherwise capture
  // a stale closure (e.g. the AppState foreground subscription).
  const profileRef = useRef<Profile | null>(null);
  const streakRef = useRef<StreakState>(defaultStreak);
  profileRef.current = profile;
  streakRef.current = streak;

  // Decide, from current state, whether the shield should be up and apply it.
  const syncLock = useCallback(() => {
    const p = profileRef.current;
    const s = streakRef.current;
    if (!p) return;
    if (p.lockEnabled && !isCompletedToday(s)) {
      lock.engage();
    } else {
      lock.release();
    }
  }, []);

  useEffect(() => {
    (async () => {
      const [p, s] = await Promise.all([loadProfile(), loadStreak()]);
      profileRef.current = p;
      streakRef.current = s;
      setProfileState(p);
      setStreak(s);
      setReady(true);
      syncLock();
    })();
  }, [syncLock]);

  // If the user escapes to the home screen and comes back, re-assert the shield
  // so a missed pump can't be waited out by backgrounding the app.
  useEffect(() => {
    const sub = RNAppState.addEventListener('change', (state) => {
      if (state === 'active') syncLock();
    });
    return () => sub.remove();
  }, [syncLock]);

  async function setProfile(next: Profile) {
    await saveProfile(next);
    profileRef.current = next;
    setProfileState(next);
    if (next.notificationsEnabled) {
      const granted = await ensurePermissions();
      if (granted) await scheduleDailyReminder(next.wakeTime);
    } else {
      await cancelReminders();
    }
    // Keep the daily auto-lock schedule in sync with the wake time + toggle.
    if (next.lockEnabled) {
      await lock.scheduleDailyLock(next.wakeTime);
    } else {
      lock.cancelDailyLock();
    }
    syncLock();
  }

  async function markComplete() {
    const next = await completeRitual(streak);
    streakRef.current = next;
    setStreak(next);
    // Pump done — drop the shield for the rest of the day.
    lock.release();
  }

  const value = useMemo<AppState>(
    () => ({
      ready,
      profile,
      streak,
      streakCount: effectiveStreak(streak),
      completedToday: isCompletedToday(streak),
      setProfile,
      markComplete,
      syncLock,
    }),
    [ready, profile, streak, syncLock]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
