import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Show an alert + play a sound even when the app is foregrounded.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

let permissionAsked = false;

/** Ask for notification permission once; returns whether it's granted. */
export async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  let granted = current.granted;
  if (!granted && !permissionAsked) {
    permissionAsked = true;
    const req = await Notifications.requestPermissionsAsync();
    granted = req.granted;
  }
  if (granted && Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Medicine reminders',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  return granted;
}

/**
 * Schedule a repeating daily local notification at "HH:MM".
 * Returns the notification id, or null if it couldn't be scheduled.
 */
export async function scheduleReminder(name: string, time: string): Promise<string | null> {
  const granted = await ensurePermission();
  if (!granted) return null;

  const [hour, minute] = time.split(':').map(Number);
  try {
    return await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Medicine reminder',
        body: `Time to take ${name}`,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        channelId: Platform.OS === 'android' ? 'reminders' : undefined,
      },
    });
  } catch {
    return null;
  }
}

export async function cancelReminder(id: string | null): Promise<void> {
  if (!id) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {
    // Already gone — nothing to do.
  }
}
