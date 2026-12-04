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

// İzin isteme penceresi açmadan sadece mevcut izne bakar
async function hasPermission(): Promise<boolean> {
  try {
    const p = await Notifications.getPermissionsAsync();
    return p.status === 'granted';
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

// true: hatırlatmalar kuruldu (ya da tarih geçmişti), false: izin yok / hata
export async function scheduleCareReminders(
  id: number,
  kind: string,
  title: string,
  dueISO: string
): Promise<boolean> {
  try {
    await cancelCareReminders(id);
    if (!(await hasPermission())) return false;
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
    return true;
  } catch (e) {
    return false;
  }
}

export async function cancelFoodReminders(petId: number) {
  try {
    await Notifications.cancelScheduledNotificationAsync('food-' + petId + '-warn');
    await Notifications.cancelScheduledNotificationAsync('food-' + petId + '-out');
  } catch (e) {
    // sorun yok
  }
}

export async function scheduleFoodReminders(
  petId: number,
  petName: string,
  runoutISO: string
): Promise<boolean> {
  try {
    await cancelFoodReminders(petId);
    if (!(await hasPermission())) return false;
    const now = new Date();
    const plan = [
      { suffix: 'warn', days: 3, text: ' için mama 3 gün sonra bitiyor' },
      { suffix: 'out', days: 0, text: ' için mama bugün bitiyor' },
    ];
    for (const p of plan) {
      const when = atNine(runoutISO, p.days);
      if (when.getTime() > now.getTime()) {
        await Notifications.scheduleNotificationAsync({
          identifier: 'food-' + petId + '-' + p.suffix,
          content: {
            title: 'Mama hatırlatması',
            body: petName + p.text,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: when,
            channelId: 'default',
          },
        });
      }
    }
    return true;
  } catch (e) {
    return false;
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