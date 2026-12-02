import * as Notifications from 'expo-notifications';
import { Alert, Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function setupNotifications(): Promise<boolean> {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Hatırlatmalar',
        importance: Notifications.AndroidImportance.HIGH,
      });
    }
    const current = await Notifications.getPermissionsAsync();
    let status = current.status;
    if (status !== 'granted') {
      const req = await Notifications.requestPermissionsAsync();
      status = req.status;
    }
    return status === 'granted';
  } catch (e) {
    return false;
  }
}

function atNine(iso: string, daysBefore: number): Date {
  const p = iso.split('-');
  return new Date(
    Number(p[0]),
    Number(p[1]) - 1,
    Number(p[2]) - daysBefore,
    9,
    0,
    0
  );
}

export async function cancelCareReminders(id: number) {
  try {
    await Notifications.cancelScheduledNotificationAsync('care-' + id + '-before');
    await Notifications.cancelScheduledNotificationAsync('care-' + id + '-due');
  } catch (e) {
    // sorun yok, iptal edilecek bildirim yoktu
  }
}

export async function scheduleCareReminders(
  id: number,
  kind: string,
  title: string,
  dueISO: string
) {
  try {
    await cancelCareReminders(id);
    const now = new Date();
    const plan = [
      { suffix: 'before', days: 1, text: 'Yarın: ' },
      { suffix: 'due', days: 0, text: 'Bugün: ' },
    ];
    for (const p of plan) {
      const when = atNine(dueISO, p.days);
      if (when.getTime() > now.getTime()) {
        await Notifications.scheduleNotificationAsync({
          identifier: 'care-' + id + '-' + p.suffix,
          content: {
            title: kind + ' hatırlatması',
            body: p.text + title,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: when,
            channelId: 'default',
          },
        });
      }
    }
  } catch (e) {
    // bildirim kurulamazsa uygulama çalışmaya devam etsin
  }
}

export async function testNotification() {
  const ok = await setupNotifications();
  if (!ok) {
    Alert.alert('Bildirim izni verilmedi', 'Telefon ayarlarından izin ver.');
    return;
  }
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Test',
      body: 'Bildirimler çalışıyor 🐾',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      channelId: 'default',
    },
  });
  Alert.alert('5 saniye içinde bildirim gelecek', 'Uygulamayı arka plana alabilirsin.');
}