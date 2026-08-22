import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

// Configure notification presentation for Native
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export const requestNotificationPermissions = async (): Promise<boolean> => {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return true;
  }

  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      return false;
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('tasks', {
        name: 'Task Reminders',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#4F46E5',
      });
    }

    return true;
  } catch (err) {
    console.warn('Notifications permission error:', err);
    return false;
  }
};

/**
 * Schedule a local push notification 15 minutes before the task's scheduled time.
 */
export const scheduleTaskReminder = async (
  title: string,
  subTasks: string[],
  taskDate: Date
): Promise<string | undefined> => {
  try {
    const reminderTime = new Date(taskDate.getTime() - 15 * 60 * 1000); // 15 minutes prior
    const now = new Date();

    if (reminderTime <= now) {
      console.log('Reminder time is in the past, skipping push schedule.');
      return undefined;
    }

    const bodyPreview = subTasks.length > 0
      ? `Steps: ${subTasks.slice(0, 2).join(', ')}${subTasks.length > 2 ? '...' : ''}`
      : 'Time to start your scheduled task!';

    if (Platform.OS === 'web') {
      // Browser timer notification fallback
      const delayMs = reminderTime.getTime() - now.getTime();
      const timerId = setTimeout(() => {
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
          new Notification(`⏰ Upcoming: ${title}`, { body: bodyPreview });
        }
      }, delayMs);
      return `web-timer-${timerId}`;
    }

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `⏰ Upcoming: ${title}`,
        body: bodyPreview,
        data: { title },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminderTime,
        channelId: Platform.OS === 'android' ? 'tasks' : undefined,
      },
    });

    return notificationId;
  } catch (error) {
    console.error('Error scheduling notification:', error);
    return undefined;
  }
};

export const cancelTaskReminder = async (notificationId?: string): Promise<void> => {
  if (!notificationId) return;

  if (Platform.OS === 'web' && notificationId.startsWith('web-timer-')) {
    const timerId = parseInt(notificationId.replace('web-timer-', ''), 10);
    clearTimeout(timerId);
    return;
  }

  if (Platform.OS !== 'web') {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.error('Error cancelling notification:', error);
    }
  }
};
