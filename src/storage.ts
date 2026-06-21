import AsyncStorage from '@react-native-async-storage/async-storage';

const PROFILE_KEY = '@mp/profile';
const STREAK_KEY = '@mp/streak';

export type Profile = {
  name: string;
  // What they are fighting for — the deep "why"
  goals: string[];
  // Today's single mission / the battle in front of them
  mission: string;
  // Wake time as "HH:MM" (24h)
  wakeTime: string;
  notificationsEnabled: boolean;
  // Whether the Screen Time "phone lock" (shield other apps until the pump is
  // done) is turned on. Actual blocking also requires authorization + an app
  // selection — see src/lock.ts.
  lockEnabled: boolean;
};

export type StreakState = {
  // Number of consecutive mornings completed
  count: number;
  // Best streak ever reached
  best: number;
  // Last completed date as "YYYY-MM-DD" (local)
  lastCompleted: string | null;
  // All-time count of completed rituals
  totalCompleted: number;
};

export const defaultProfile: Profile = {
  name: '',
  goals: [],
  mission: '',
  wakeTime: '06:30',
  notificationsEnabled: true,
  lockEnabled: true,
};

export const defaultStreak: StreakState = {
  count: 0,
  best: 0,
  lastCompleted: null,
  totalCompleted: 0,
};

export function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function dateFromKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function daysBetween(a: string, b: string): number {
  const ms = dateFromKey(b).getTime() - dateFromKey(a).getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

export async function loadProfile(): Promise<Profile | null> {
  const raw = await AsyncStorage.getItem(PROFILE_KEY);
  if (!raw) return null;
  return { ...defaultProfile, ...JSON.parse(raw) };
}

export async function saveProfile(profile: Profile): Promise<void> {
  await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export async function loadStreak(): Promise<StreakState> {
  const raw = await AsyncStorage.getItem(STREAK_KEY);
  if (!raw) return { ...defaultStreak };
  return { ...defaultStreak, ...JSON.parse(raw) };
}

async function saveStreak(streak: StreakState): Promise<void> {
  await AsyncStorage.setItem(STREAK_KEY, JSON.stringify(streak));
}

export function isCompletedToday(streak: StreakState): boolean {
  return streak.lastCompleted === todayKey();
}

// Records a completed ritual for today and rolls the streak forward.
// If the last completion was yesterday, the streak grows. If it was
// before yesterday, the streak resets to 1. Same-day repeats are no-ops.
export async function completeRitual(streak: StreakState): Promise<StreakState> {
  const today = todayKey();
  if (streak.lastCompleted === today) return streak;

  let nextCount: number;
  if (streak.lastCompleted && daysBetween(streak.lastCompleted, today) === 1) {
    nextCount = streak.count + 1;
  } else {
    nextCount = 1;
  }

  const next: StreakState = {
    count: nextCount,
    best: Math.max(streak.best, nextCount),
    lastCompleted: today,
    totalCompleted: streak.totalCompleted + 1,
  };
  await saveStreak(next);
  return next;
}

// If the user has missed a day (last completion older than yesterday),
// the displayed streak should read 0 until they complete again.
export function effectiveStreak(streak: StreakState): number {
  if (!streak.lastCompleted) return 0;
  const today = todayKey();
  const gap = daysBetween(streak.lastCompleted, today);
  if (gap <= 1) return streak.count;
  return 0;
}
