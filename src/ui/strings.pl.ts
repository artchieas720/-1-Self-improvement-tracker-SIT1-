// Zamknięty słownik etykiet interfejsu (SWS NF12, Załącznik 4C). Ekrany biorą teksty tylko stąd.

export const S = {
  // Załącznik 4C – nazwy akcji i miar
  ACTION_COMPLETE_TODAY: 'Zalicz',
  STATUS_DONE_TODAY: 'Zaliczone dziś',
  STATUS_TODO_TODAY: 'Do wykonania dziś',
  DUE_TODAY: 'do 23:59',
  REMINDER_SHORT: (godz: string) => `przyp. ${godz}`,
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
    'Ustal cel, zaznaczaj wykonanie i patrz, jak aplikacja z każdym dniem nabiera kolorów.',
  LOGIN_TITLE: 'Witaj ponownie',
  REGISTER_TITLE: 'Załóż konto',
  ACTION_LOGIN: 'Zaloguj się',
  ACTION_LOGIN_LOADING: 'Logowanie…',
  ACTION_REGISTER: 'Utwórz konto',
  ACTION_REGISTER_LOADING: 'Tworzenie konta…',
  ACTION_OPEN_REGISTER: 'Załóż konto',
  FIELD_EMAIL: 'E-mail',
  FIELD_PASSWORD: 'Hasło',
  FIELD_PASSWORD_REPEAT: 'Powtórz hasło',
  GDPR_ACCEPT: 'Zapoznałem(-am) się z klauzulą informacyjną RODO',
  GDPR_PREFIX: 'Zapoznałem(-am) się z ',
  GDPR_LINK: 'klauzulą informacyjną RODO',
  LOGIN_NO_ACCOUNT: 'Nie masz konta?',
  LOGIN_NO_ACCOUNT_LINK: 'Załóż je',
  REGISTER_HAVE_ACCOUNT: 'Masz już konto?',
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
  ACTION_BACK: 'Wróć',

  // Cele i szczegóły celu (F08, F10, F12; ICK 09, 09a, 11)
  GOAL_DETAILS: 'Szczegóły celu',
  GOAL_MENU: (cel: string) => `Opcje celu „${cel}”`,
  ACTION_CHANGE_REMINDER: 'Zmień przypomnienie',
  REMINDER_AT: (godzina: string) => `Przypomnienie ${godzina}`,
  REMINDER_NONE: 'Bez przypomnienia',
  GOAL_SINCE: (data: string) => `Od ${data}`,
  SINCE_START: (zmiana: string) => `${zmiana} od startu`,
  COUNT_DONE: 'Wykonania',
  COUNT_MISSED: 'Pominięcia',
  FIELD_REMINDER: 'Przypomnienie',
  FIELD_SINCE: 'Cel od',
  RECENT_ENTRIES: 'Ostatnie wpisy',
  ENTRY_DONE: 'Wykonanie',
  ENTRY_MISSED: 'Pominięcie',
  ENTRIES_EMPTY:
    'Nie ma jeszcze wpisów. Pojawią się po pierwszym zaliczeniu albo po zakończonej dobie.',
  ERROR_LOAD_ENTRIES: 'Nie udało się pobrać wpisów',
  GOAL_NOT_FOUND: 'Tego celu już nie ma',
  DELETE_GOAL_TITLE: 'Usunąć cel?',
  DELETE_GOAL_BODY: (cel: string) =>
    `„${cel}” zniknie razem ze wszystkimi wpisami. Tego nie da się cofnąć. Wskaźnik ogólny i Kolory przeliczą się z pozostałych celów.`,
  ACTION_DELETE_LOADING: 'Usuwanie…',
  ERROR_NOT_DELETED_NETWORK: 'Nie usunięto – brak połączenia',
  ERROR_NOT_DELETED: 'Nie usunięto – coś poszło nie tak',
  NOT_DELETED_BODY: 'Cel i jego wpisy zostają bez zmian.',
  DELETED: (cel: string) => `Usunięto cel „${cel}”`,
  ACTION_GOAL_STATS: 'Statystyki celu',

  // Statystyki (F16; ICK 12, 12a). Bez procentów – % tylko przy Kolorach.
  PERIOD_WEEK: 'Tydzień',
  PERIOD_MONTH: 'Miesiąc',
  PERIOD_YEAR: 'Rok',
  PERIOD_PREV: 'Poprzedni okres',
  PERIOD_NEXT: 'Następny okres',
  MONTHS: [
    'Styczeń',
    'Luty',
    'Marzec',
    'Kwiecień',
    'Maj',
    'Czerwiec',
    'Lipiec',
    'Sierpień',
    'Wrzesień',
    'Październik',
    'Listopad',
    'Grudzień',
  ],
  // dopełniacz: „14 października 2026”
  MONTHS_OF: [
    'stycznia',
    'lutego',
    'marca',
    'kwietnia',
    'maja',
    'czerwca',
    'lipca',
    'sierpnia',
    'września',
    'października',
    'listopada',
    'grudnia',
  ],
  // 1 / 2–4 / 5 i więcej
  FORMS_DONE: ['wykonanie', 'wykonania', 'wykonań'],
  FORMS_MISSED: ['pominięcie', 'pominięcia', 'pominięć'],
  STATS_TOTAL: 'Łącznie',
  STATS_PER_GOAL: 'Według celów',
  STATS_EMPTY: 'W tym okresie nie ma jeszcze wpisów.',
  STATS_BEFORE_FIRST: (data: string) =>
    `W tym okresie nie było jeszcze celów. Pierwszy cel powstał ${data}.`,
  STATS_FILTER: (cel: string) => `Tylko „${cel}”`,

  // Przypomnienia (F18–F20, NF10; ICK 10c)
  CHANNEL_REMINDERS: 'Przypomnienia',
  REMINDER_BODY: 'Pora na dzisiejszy krok. Po wszystkim zalicz cel w aplikacji.',
  REMINDER_NO_PERMISSION: 'Przypomnienie nieaktywne – brak zgody na powiadomienia',
  ACTION_OPEN_SETTINGS: 'Otwórz ustawienia telefonu',
  ACTION_ENABLE_NOTIFICATIONS: 'Włącz powiadomienia',
  REMINDER_NOT_SET:
    'Nie udało się ustawić przypomnienia. Spróbujemy ponownie przy następnym uruchomieniu.',
  // Pomoc (NF12; ICK 16). Nazwa z SWS; Figma i README mówiły „Jak działa wskaźnik”.
  HELP_TITLE: 'Jak liczymy postęp',
  HELP_OPEN: 'Jak liczymy postęp – pomoc',
  HELP_GOAL: [
    'Każdy cel startuje od 100 pkt.',
    'Zaliczenie podnosi wskaźnik celu o 1%. Zakończony dzień bez zaliczenia to pominięcie i obniża go o 1%.',
    'Dzień, w którym dodajesz cel, nie jest pominięciem. Przerwa nigdy nie zeruje postępu.',
  ],
  HELP_GOAL_FORMULA: '100 × 1,01^w × 0,99^p',
  HELP_GOAL_FORMULA_A11Y:
    '100 razy 1,01 do potęgi liczby wykonań razy 0,99 do potęgi liczby pominięć',
  HELP_GOAL_EXAMPLE: 'Przykład: 10 wykonań i 2 pominięcia to 108,3 pkt.',
  HELP_OVERALL: [
    'Wszystkie cele zbierają do jednego wspólnego wyniku: ten sam wzór liczymy na sumie wykonań i sumie pominięć ze wszystkich celów.',
    'Nowy cel nie obniża wskaźnika ogólnego. Zaczyna się liczyć od pierwszego wpisu.',
  ],
  HELP_OVERALL_EXAMPLE: 'Przykład: 20 wykonań i 9 pominięć łącznie to 111,5 pkt.',
  HELP_SATURATION: [
    'Kolory pokazują, jak regularnie działasz, i od nich zależy tło aplikacji.',
    '+5 punktów procentowych raz na dobę, w której zaliczysz co najmniej jeden cel – bez względu na to, ile celów zaliczysz.',
    '−3 punkty procentowe za każdą zakończoną dobę bez żadnego zaliczenia.',
    'Kolory nigdy nie spadają poniżej połowy najwyższego poziomu, jaki udało Ci się osiągnąć. Najwyżej 100%.',
  ],
  HELP_DAY_TITLE: 'Dzień i cofanie',
  HELP_DAY: [
    'Dzień liczymy według strefy czasowej telefonu, do 23:59.',
    'Cofnąć można tylko dzisiejsze zaliczenie, do 23:59. Starsze wpisy zostają bez zmian.',
    'Wyniki pokazujemy z jednym miejscem po przecinku, a zmiana to różnica pokazanych wartości.',
  ],

  // Profil i usunięcie konta (F04, I01; ICK 15)
  PROFILE_NOTIFICATIONS: 'Powiadomienia',
  NOTIFICATIONS_ON: 'Włączone',
  NOTIFICATIONS_OFF: 'Wyłączone – przypomnienia nie przyjdą',
  DELETE_ACCOUNT_TITLE: 'Usunąć konto?',
  DELETE_ACCOUNT_BODY:
    'Konto, wszystkie cele i cała historia wykonań znikną na zawsze. Tego nie da się cofnąć.',
  DELETE_ACCOUNT_HINT: 'Trwale usuwa konto i wszystkie dane. Tego nie da się cofnąć.',
  ACTION_DELETE_ACCOUNT_LOADING: 'Usuwanie konta…',
  ERROR_ACCOUNT_NOT_DELETED_NETWORK: 'Nie usunięto konta – brak połączenia',
  ERROR_ACCOUNT_NOT_DELETED: 'Nie usunięto konta – coś poszło nie tak',
  ACCOUNT_NOT_DELETED_BODY: 'Konto i dane zostają bez zmian.',
  REMINDERS_NOT_SET:
    'Nie udało się ustawić przypomnień. Spróbujemy ponownie przy następnym uruchomieniu.',
  ACTION_ALL_GOALS: 'Pokaż wszystkie cele',
  ERROR_LOAD_STATS: 'Nie udało się pobrać statystyk',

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

  // Powitanie, logowanie, rejestracja (Figma 01–03)
  BRAND: '1%',
  WELCOME_CARD_DAY: 'Dzień 1',
  WELCOME_CARD_WEEK: 'Tydzień 1',
  WELCOME_CARD_GOAL: 'Nauka hiszpańskiego',
  LOGIN_SUBTITLE: 'Zaloguj się, aby wrócić do swoich celów i historii.',
  REGISTER_SUBTITLE: 'Cele i historia zapiszą się na Twoim koncie.',
  ACTION_SHOW_PASSWORD: 'Pokaż hasło',
  ACTION_HIDE_PASSWORD: 'Ukryj hasło',

  // Formularz celu (Figma 10)
  FIELD_TIME: 'Godzina',

  // Pomoc (Figma 16)
  HELP_COLORS_NOTE:
    'Liczba zawsze stoi obok koloru, więc kolor nie jest jedynym źródłem informacji.',

  // Start i Profil (Figma 07, 08, 15)
  HISTORY_TITLE: 'Historia',
  // od niedzieli, jak Date.getUTCDay()
  WEEKDAYS_FULL: ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'],
  MONTHS_SHORT: [
    'sty',
    'lut',
    'mar',
    'kwi',
    'maj',
    'cze',
    'lip',
    'sie',
    'wrz',
    'paź',
    'lis',
    'gru',
  ],
  DAY_DONE_GOALS: 'celów',
  DAY_DONE_TILE_INDEX: 'wskaźnik dziś',
  DAY_DONE_TILE_COLORS: 'kolory',
  DAY_DONE_TILE_TOTAL: 'ogółem',
  ACTION_SEE_STATS: 'Zobacz statystyki',
  FORMS_GOALS: ['cel', 'cele', 'celów'],
  PROFILE_SINCE: 'konto od',
  PROFILE_COLORS: 'kolory',

  // Historia (Figma 13; F17)
  FILTER_ALL: 'Wszystkie',
  WEEKDAYS_SHORT: ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'],
  LEGEND_MISSED: 'pominięty',
  LEGEND_DONE: 'wykonany',
  LEGEND_LESS: 'mniej',
  LEGEND_MORE: 'więcej',
  ENTRY_NONE: 'bez wpisu',
  DAY_DONE_OF: (dzien: string, ile: number, z: number) => `${dzien}: wykonane ${ile} z ${z}`,
  DAY_MISSED: (dzien: string) => `${dzien}: pominięte`,
  DAY_EMPTY: (dzien: string) => `${dzien}: bez wpisów`,
  DAY_CLOSED: 'Ta doba jest zamknięta. Cofnąć można tylko dzisiejsze zaliczenie, do 23:59.',

  // Cele (Figma 11)
  DAILY: 'Codziennie',
  GOAL_DELETE_NOTE: 'Usunięcie wymaga potwierdzenia i kasuje historię celu.',

  // Szczegóły celu: wykres, skuteczność, historia (Figma 09, F15)
  CHART_LABEL: (od: string, doDnia: string) => `Wykres wskaźnika celu od ${od} do ${doDnia}`,
  CHART_TODAY: 'dziś',
  GOAL_EFFICIENCY: 'Skuteczność',
  GOAL_DAYS_OF: (zrobione: number, wszystkie: number) => `${zrobione} z ${wszystkie} dni`,
  GOAL_UNDO_UNTIL: 'cofniesz do 23:59',
  ENTRY_DONE_SHORT: 'Zaliczone',
  ENTRY_MISSED_SHORT: 'Pominięte',
  ACTION_UNDO_SHORT: 'Cofnij',
  YESTERDAY: 'Wczoraj',
} as const;
