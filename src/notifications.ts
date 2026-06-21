import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function ensurePermissions(): Promise<boolean> {
  const settings = await Notifications.getPermissionsAsync();
  if (settings.granted) return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

function parseTime(wakeTime: string): { hour: number; minute: number } {
  const [h, m] = wakeTime.split(':').map(Number);
  return { hour: h || 6, minute: m || 30 };
}

// Schedules (or reschedules) the single daily morning reminder. Cancels any
// previous schedule first so changing the wake time never stacks duplicates.
export async function scheduleDailyReminder(wakeTime: string): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();

  if (Platform.OS === 'web') return;

  const { hour, minute } = parseTime(wakeTime);
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Before you touch your phone…',
      body: 'Your pump is waiting. Listen first. Then conquer the day.',
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}

export async function cancelReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
