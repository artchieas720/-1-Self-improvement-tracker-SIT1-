// Zamknięty słownik etykiet interfejsu (SWS NF12, Załącznik 4C). Ekrany biorą teksty tylko stąd.

export const S = {
  // Załącznik 4C – nazwy akcji i miar
  ACTION_COMPLETE_TODAY: 'Zalicz',
  STATUS_DONE_TODAY: 'Zaliczone dziś',
  STATUS_TODO_TODAY: 'Do wykonania dziś',
  ACTION_UNDO_TODAY: 'Cofnij wykonanie',
  ACTION_ADD_GOAL: 'Dodaj cel',
  SAVE_GOAL: 'Zapisz cel',
  SAVE_CHANGES: 'Zapisz zmiany',
  ACTION_DELETE_GOAL: 'Usuń cel',
  DELETE_ACCOUNT: 'Usuń konto',
  ACTION_RETRY: 'Spróbuj ponownie',
  ACTION_LOGOUT: 'Wyloguj się',
  METRIC_GOAL: 'Wskaźnik celu',
  METRIC_OVERALL: 'Wskaźnik ogólny',
  METRIC_SATURATION: 'Kolory',

  // Zakładki (SWS Zał. 4B)
  TAB_START: 'Start',
  TAB_GOALS: 'Cele',
  TAB_STATS: 'Statystyki',
  TAB_PROFILE: 'Profil',

  // Konto (F01, F02, ICK karta 8)
  WELCOME_TITLE: 'Codziennie o 1% lepiej.',
  WELCOME_BODY:
    'Każde zaliczenie celu podnosi wynik o 1%, każde pominięcie obniża go o 1%. Przerwa nigdy nie zeruje postępu.',
  LOGIN_TITLE: 'Witaj ponownie',
  REGISTER_TITLE: 'Utwórz konto',
  ACTION_LOGIN: 'Zaloguj się',
  ACTION_LOGIN_LOADING: 'Logowanie…',
  ACTION_REGISTER: 'Utwórz konto',
  ACTION_REGISTER_LOADING: 'Tworzenie konta…',
  ACTION_OPEN_REGISTER: 'Załóż konto',
  LINK_TO_REGISTER: 'Nie masz konta? Załóż je',
  LINK_TO_LOGIN: 'Masz już konto? Zaloguj się',
  FIELD_EMAIL: 'E-mail',
  FIELD_PASSWORD: 'Hasło',
  FIELD_PASSWORD_REPEAT: 'Powtórz hasło',
  GDPR_ACCEPT: 'Zapoznałem(-am) się z klauzulą informacyjną RODO',
  GDPR_SHOW: 'Pokaż klauzulę',
  GDPR_HIDE: 'Ukryj klauzulę',
  // SWS Załącznik 4A
  GDPR_CLAUSE:
    'Administratorem danych osobowych przetwarzanych w projekcie dydaktycznym „1%” (SIT1%) realizowanym w Polsko-Japońskiej Akademii Technik Komputerowych w Gdańsku jest zespół projektowy Grupy 52 (kontakt: przez repozytorium projektu / opiekuna przedmiotu). Przetwarzamy wyłącznie Twój adres e-mail oraz wprowadzone przez Ciebie dane o celach i historii ich wykonania w celu umożliwienia logowania i działania funkcji aplikacji (art. 6 ust. 1 lit. a i b RODO). Dane są przechowywane na serwerach usługi Supabase zlokalizowanych w Unii Europejskiej i chronione mechanizmem izolacji kont (Row Level Security). Nie przekazujemy danych podmiotom reklamowym ani nie stosujemy narzędzi śledzących. W każdej chwili masz prawo wglądu do swoich danych, ich modyfikacji oraz natychmiastowego, trwałego usunięcia konta wraz ze wszystkimi danymi bezpośrednio w aplikacji (Profil → Usuń konto). Po zakończeniu odbioru dydaktycznego projektu wszystkie konta testowe zostaną trwale usunięte.',
  PROFILE_EMAIL: 'Zalogowano jako',

  // Start (F06, F09, F10, F14; ICK 06–08)
  TODAY: 'Dzisiaj',
  TODAY_COUNT: (zaliczone: number, wszystkie: number) => `${zaliczone} z ${wszystkie}`,
  TODAY_CHANGE: (zmiana: string) => `${zmiana} dziś`,
  EMPTY_TITLE: 'Nie masz jeszcze celów',
  EMPTY_BODY:
    'Zacznij od czegoś małego, 10 minut dziennie wystarczy. Pierwszy cel doda pierwsze kolory.',
  ACTION_ADD_FIRST_GOAL: 'Dodaj pierwszy cel',
  STATUS_SAVING: 'Zapisywanie…',
  SAVED: (cel: string, zmiana: string) => `Zaliczono „${cel}” · ${zmiana}`,
  UNDONE: (cel: string) => `Cofnięto wykonanie „${cel}”`,
  ERROR_NOT_SAVED_NETWORK: 'Nie zapisano – brak połączenia',
  ERROR_NOT_SAVED: 'Nie zapisano – coś poszło nie tak',
  NOT_SAVED_BODY: (cel: string) => `„${cel}” czeka. Wskaźnik bez zmian.`,
  STALE: (godzina: string) => `Brak połączenia. Dane z ${godzina}.`,
  ERROR_LOAD: 'Nie udało się pobrać celów',
  UNDO_TITLE: 'Cofnąć wykonanie?',
  UNDO_BODY: 'Pozostałe zaliczenia dnia zostają. Cofnąć można tylko dzisiejszy wpis, do 23:59.',
  ACTION_KEEP: 'Zostaw',
  UNDO_CLOSED_TITLE: 'Tego wpisu nie można cofnąć',
  UNDO_CLOSED_BODY:
    'Ten dzień jest już zamknięty. Cofnąć można tylko dzisiejsze zaliczenie, do 23:59. Wpis i wynik celu zostają bez zmian.',
  ACTION_UNDERSTOOD: 'Rozumiem',
  DAY_DONE_TITLE: 'Dzień zaliczony!',
  DAY_DONE_BODY: 'Gdy zrobisz przerwę, kolory zaczną powoli gasnąć, ale nie spadną poniżej połowy.',
  ACTION_CLOSE: 'Zamknij',

  // Formularz celu (F05, F07; ICK 10, 10a–10c)
  NEW_GOAL_TITLE: 'Nowy cel',
  EDIT_GOAL_TITLE: 'Edytuj cel',
  FIELD_GOAL_NAME: 'Nazwa celu',
  FIELD_GOAL_DESCRIPTION: 'Opis (opcjonalnie)',
  FIELD_GOAL_REMINDER: 'Godzina przypomnienia (opcjonalnie)',
  REMINDER_PLACEHOLDER: 'GG:MM',
  NEW_GOAL_HINT:
    'Cel startuje od 100 pkt. Każde zaliczenie dodaje 1%, a każde pominięcie odejmuje 1%.',
  ACTION_SAVE_LOADING: 'Zapisywanie…',
  ERROR_GOAL_NAME: 'Nazwa jest wymagana – wpisz od 1 do 50 znaków',
  ERROR_GOAL_DESCRIPTION: 'Opis może mieć najwyżej 300 znaków',
  ERROR_GOAL_REMINDER: 'Podaj godzinę w formacie GG:MM, np. 07:30',
  DISCARD_NEW_TITLE: 'Odrzucić nowy cel?',
  DISCARD_EDIT_TITLE: 'Odrzucić zmiany?',
  DISCARD_BODY: 'Wpisane dane nie zostaną zapisane.',
  ACTION_BACK_TO_EDIT: 'Wróć do edycji',
  ACTION_DISCARD: 'Odrzuć',

  // Komunikaty błędów (F01, F02, I04)
  ERROR_EMAIL_INVALID: 'Podaj poprawny adres e-mail',
  ERROR_PASSWORD_SHORT: 'Hasło musi mieć co najmniej 8 znaków',
  ERROR_PASSWORD_MISMATCH: 'Hasła nie są takie same',
  ERROR_GDPR_REQUIRED: 'Potwierdź zapoznanie się z klauzulą RODO',
  ERROR_BAD_CREDENTIALS: 'Nieprawidłowy e-mail lub hasło',
  ERROR_EMAIL_TAKEN: 'Konto z tym adresem już istnieje. Zaloguj się.',
  ERROR_NETWORK: 'Brak połączenia z internetem',
  ERROR_UNKNOWN: 'Coś poszło nie tak',
} as const;
