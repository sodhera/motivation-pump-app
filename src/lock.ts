import { Platform } from 'react-native';
import * as DeviceActivity from 'react-native-device-activity';
import type {
  ShieldActions,
  ShieldConfiguration,
} from 'react-native-device-activity';

// The "phone lock" that actually has teeth. On iOS we use Apple's Screen Time
// stack (FamilyControls / ManagedSettings / DeviceActivity) via
// react-native-device-activity to *shield* the apps the user chose. While the
// shield is up, tapping any of those apps shows a block screen instead of
// opening — so nothing else on the phone is usable until the morning pump is
// done. iOS does not allow trapping the user inside our app (that needs a
// supervised/MDM device), so shielding everything else is the enforced
// equivalent.
//
// Everything here no-ops on platforms / devices where the API isn't available
// (Android, the iOS Simulator) so the rest of the app keeps working.

// Identifier the chosen apps are persisted under (via the native picker).
export const SELECTION_ID = 'mp.blocked-apps';
// Name of the recurring DeviceActivity schedule that re-locks each morning.
export const ACTIVITY_NAME = 'mp.morning-lock';

// Maps to AuthorizationStatus: 0 notDetermined, 1 denied, 2 approved.
const APPROVED = 2;

const shieldStyle: ShieldConfiguration = {
  backgroundColor: { red: 10, green: 10, blue: 11 },
  titleColor: { red: 255, green: 59, blue: 48 },
  subtitleColor: { red: 154, green: 154, blue: 165 },
  iconSystemName: 'bolt.fill',
  iconTint: { red: 255, green: 59, blue: 48 },
  title: 'NOT YET.',
  subtitle: 'Open Motivation Pump and do the morning pump first. Then the day is yours.',
  primaryButtonLabel: 'Open Motivation Pump',
  primaryButtonBackgroundColor: { red: 255, green: 59, blue: 48 },
};

const shieldActions: ShieldActions = {
  // Tapping the button on the block screen jumps straight into our app without
  // unblocking the shielded app ("defer" keeps the shield up).
  primary: {
    behavior: 'defer',
    actions: [{ type: 'openApp' }],
  },
};

/** True only on a real iOS device where the Screen Time API is usable. */
export function isSupported(): boolean {
  if (Platform.OS !== 'ios') return false;
  try {
    return DeviceActivity.isAvailable();
  } catch {
    return false;
  }
}

/** 0 = not asked, 1 = denied, 2 = approved. */
export function getStatus(): number {
  if (!isSupported()) return 0;
  try {
    return DeviceActivity.getAuthorizationStatus();
  } catch {
    return 0;
  }
}

export function isAuthorized(): boolean {
  return getStatus() === APPROVED;
}

/** Prompt for Screen Time permission. Resolves to whether it's now granted. */
export async function requestAccess(): Promise<boolean> {
  if (!isSupported()) return false;
  try {
    await DeviceActivity.requestAuthorization('individual');
  } catch {
    // User dismissed or denied — fall through and report current status.
  }
  return isAuthorized();
}

/** Whether the user has picked at least one app/category to block. */
export function hasSelection(): boolean {
  if (!isSupported()) return false;
  try {
    return !!DeviceActivity.getFamilyActivitySelectionId(SELECTION_ID);
  } catch {
    return false;
  }
}

/** Is the shield currently up (other apps blocked right now)? */
export function isLocked(): boolean {
  if (!isSupported()) return false;
  try {
    return DeviceActivity.isShieldActive();
  } catch {
    return false;
  }
}

/** Raise the shield now — block the chosen apps. */
export function engage(): void {
  if (!isAuthorized() || !hasSelection()) return;
  try {
    DeviceActivity.updateShield(shieldStyle, shieldActions);
    DeviceActivity.blockSelection({ activitySelectionId: SELECTION_ID }, 'engage');
  } catch {}
}

/** Drop the shield — the pump is done, the phone is unlocked for the day. */
export function release(): void {
  if (!isSupported()) return;
  try {
    DeviceActivity.unblockSelection({ activitySelectionId: SELECTION_ID }, 'release');
  } catch {}
}

// Register a repeating daily schedule so the shield comes back up at wake time
// every morning even if the app is never opened. The ActivityMonitor extension
// runs `intervalDidStart` in the background and re-applies the block via the
// action we configure here.
export async function scheduleDailyLock(wakeTime: string): Promise<void> {
  if (!isAuthorized() || !hasSelection()) return;
  const [hour, minute] = wakeTime.split(':').map((n) => parseInt(n, 10));
  if (Number.isNaN(hour) || Number.isNaN(minute)) return;

  try {
    DeviceActivity.configureActions({
      activityName: ACTIVITY_NAME,
      callbackName: 'intervalDidStart',
      actions: [
        {
          type: 'blockSelection',
          familyActivitySelectionId: SELECTION_ID,
        },
      ],
    });

    DeviceActivity.stopMonitoring([ACTIVITY_NAME]);
    await DeviceActivity.startMonitoring(
      ACTIVITY_NAME,
      {
        intervalStart: { hour, minute },
        intervalEnd: { hour: 23, minute: 59 },
        repeats: true,
      },
      []
    );
  } catch {}
}

/** Tear down the recurring schedule (e.g. if the user disables the lock). */
export function cancelDailyLock(): void {
  if (!isSupported()) return;
  try {
    DeviceActivity.stopMonitoring([ACTIVITY_NAME]);
    DeviceActivity.cleanUpAfterActivity(ACTIVITY_NAME);
  } catch {}
}
