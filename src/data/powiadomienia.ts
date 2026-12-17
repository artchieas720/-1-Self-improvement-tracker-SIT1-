// INotificationService na expo-notifications i mapa przypomnień w AsyncStorage (F18–F20, NF09, NF10).
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import {
  godzinaIMinuta,
  type IMagazynPrzypomnien,
  type INotificationService,
  type MapaPrzypomnien,
  PREFIKS_PRZYPOMNIENIA,
  type Zgoda,
} from '@/domain/przypomnienia';
import { S } from '@/ui/strings.pl';

const KANAL = 'przypomnienia';
// AndroidImportance.DEFAULT; przez nazwę ESLint (import/namespace) nie widzi wyliczenia z pliku .types
const DOMYSLNA_WAGA = 5 as Notifications.AndroidImportance;
const KLUCZ_MAPY = 'sit1.przypomnienia';

// Na pierwszym planie powiadomienie też widać, ale bez dźwięku i bez plakietki.
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

let kanal: Promise<unknown> | null = null;

/** Android: kanał „Przypomnienia” musi istnieć przed pytaniem o zgodę i przed planowaniem. */
function przygotujKanal() {
  if (Platform.OS !== 'android') return Promise.resolve();
  kanal ??= Notifications.setNotificationChannelAsync(KANAL, {
    name: S.CHANNEL_REMINDERS,
    importance: DOMYSLNA_WAGA,
  }).catch((e: unknown) => {
    kanal = null; // następna próba utworzy kanał od nowa
    throw e;
  });
  return kanal;
}

const naZgode = (p: Notifications.NotificationPermissionsStatus): Zgoda =>
  p.granted ? 'jest' : p.canAskAgain ? 'mozna_zapytac' : 'brak';

export const uslugaPowiadomien: INotificationService = {
  async zaplanowane() {
    const lista = await Notifications.getAllScheduledNotificationsAsync();
    return lista.map((n) => n.identifier).filter((id) => id.startsWith(PREFIKS_PRZYPOMNIENIA));
  },
  async zaplanuj({ id, goalId, godzina, nazwa }) {
    await przygotujKanal();
    await Notifications.scheduleNotificationAsync({
      identifier: id,
      content: { title: nazwa, body: S.REMINDER_BODY, data: { goalId } },
      // Domyślne doręczenie „bestEffort”: bez uprawnienia do dokładnych alarmów (NF09).
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        channelId: KANAL,
        ...godzinaIMinuta(godzina),
      },
    });
  },
  anuluj: (id) => Notifications.cancelScheduledNotificationAsync(id),
  anulujWszystkie: () => Notifications.cancelAllScheduledNotificationsAsync(),
  zgoda: async () => naZgode(await Notifications.getPermissionsAsync()),
  async poprosOZgode() {
    await przygotujKanal();
    return naZgode(
      await Notifications.requestPermissionsAsync({
        ios: { allowAlert: true, allowSound: true, allowBadge: false },
      }),
    );
  },
  poDotknieciu(gdy) {
    const sub = Notifications.addNotificationResponseReceivedListener(() => gdy());
    return () => sub.remove();
  },
};

export const magazynPrzypomnien: IMagazynPrzypomnien = {
  async odczytaj() {
    try {
      const zapis = await AsyncStorage.getItem(KLUCZ_MAPY);
      return zapis ? (JSON.parse(zapis) as MapaPrzypomnien) : {};
    } catch {
      return {}; // uszkodzony zapis: uzgodnienie zaplanuje wszystko od nowa
    }
  },
  zapisz: (mapa) => AsyncStorage.setItem(KLUCZ_MAPY, JSON.stringify(mapa)),
};
