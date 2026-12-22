# Roadmapa „1%” (SIT1%)

Stan na 21.12.2026: Sprinty A, B i C oraz wygląd z Figmy są w `dev` (PR #1–#4, CI zielone); `main` stoi na Sprincie A. Sprint 1 nie dał przyrostu kodu (M1 z 06.12 niespełniony – karta BYT 05), więc terminy z WPP v2.1 przesuwamy tak, żeby zdążyć na odbiór BYT 17.01.2027. Oddanie ICK (Figma, 2 linki, PDF do 10 plansz) jest 15.01.2027 do 23:59.

Zakres v1.0 to wymagania **M** z SWS v2.1. Wymagania S (F15 wykres, F17 kalendarz) robimy, jeśli starczy czasu; C (F03 reset hasła) dopiero na końcu.

Legenda: ☐ do zrobienia · ◐ w toku · ☑ gotowe

---

## Kamienie milowe

| Kamień | Termin | Co musi działać | Tor | Stan 21.12 |
|---|---|---|---|---|
| ICK – Hi-Fi do audytu | 20.12.2026 | połączenia Prototype S1–S5, poprawki A01–A09, przejścia audytu | ICK | ◐ po terminie: połączenia S1–S5 są w pliku, z audytu zostały co najmniej A03, A04 i A06–A09 |
| **M1** Fundament | 20.12.2026 | repozytorium, CI, `sit1-dev`/`sit1-prod`, schemat z RLS, rejestracja i logowanie na Androidzie | BYT | ◐ po terminie: brakuje `sit1-prod`, ochrony `main` i logowania na Androidzie |
| **M2** Rdzeń | 03.01.2027 | S1 (cel), S2 (Zalicz), S5 (cofnij), pominięcia, wskaźniki i Kolory z testami domeny | BYT | ◐ kod w `dev`; brakuje przejścia na telefonie |
| Zjazd 7 ICK | 2–3.01.2027 | dostępność i komplet klikalnych ścieżek | ICK | ☐ |
| **M3** Komplet M + zamrożenie | 08.01.2027 | S3 (statystyki), S4 (przypomnienia), usunięcie konta F04, APK preview | BYT | ◐ kod w `dev`; brakuje APK i prób na telefonie |
| Pilotaż i testy | 09–13.01.2027 | 5 uczestników: aplikacja (BYT) i te same S1–S5 w Figmie (ICK) w jednej sesji; TF01–TF13 | oba | ☐ |
| Poprawki po teście | 13–14.01.2027 | co najmniej jedna poprawka w Figmie (ICK) i błędy krytyczne w aplikacji | oba | ☐ |
| Oddanie ICK | 15.01.2027, 23:59 | link do pliku, link /proto/, PDF do 10 plansz | ICK | ☐ |
| **Odbiór BYT** | 17.01.2027 | APK, README, protokoły testów, demonstracja 3 scenariuszy | BYT | ☐ |

---

## Sprint A – fundament (14–20.12)

- ◐ Repozytorium GitHub, ochrona `main`, GitHub Actions (`lint`, `typecheck`, `test`) (Krzysztof) – PB01 · CI gotowe (`.github/workflows/ci.yml`); `main` dalej bez ochrony (21.12), włącza ją właściciel repo
- ☑ Projekt Expo SDK 52+, TypeScript strict, Expo Router z 4 zakładkami (Filip) – PB01 · Expo SDK 58
- ◐ Supabase `sit1-dev` i `sit1-prod` w UE; migracje z `ERD_SIT1_v2.sql`, RLS, wyzwalacze, `get_goals_summary` (Krzysztof) – PB03 · `sit1-dev` działa (eu-north-1); `sit1-prod` jeszcze nie ma
- ☑ `src/domain`: `wskaznikCelu`, `wskaznikOgolny(W, P)`, `nasycenie`, `brakujaceDoby`, `round1`, `delta` + testy na danych A0 / A / C z README (Oskar) – PB11, PB13
- ☑ `strings.pl.ts` i ThemeContext z tokenami v2 (Filip) – PB14, PB20
- ◐ Rejestracja z klauzulą RODO, logowanie, sesja w AsyncStorage, wylogowanie (Krzysztof, Artur) – PB04, PB05 · kod gotowy, sprawdzony w symulatorze iOS; czeka na test na Androidzie

**Gotowe, gdy:** logowanie działa na telefonie z Androidem, a `npm test` liczy 109,3 / 111,5 / 113,7 / 100,8 pkt i Kolory 39% / 44% / 35%.

Stan 15.12: `npm test` liczy wszystkie wartości z README. Brakuje projektu `sit1-prod` i próby logowania na Androidzie. W stanie A+S5 CZ ma 104,0, nie 104,1 – README jest już poprawione, Figmę (ICK) trzeba jeszcze poprawić.

## Sprint B – rdzeń (21.12–3.01)

- ☑ Start (06–08): wskaźnik ogólny, chip Kolorów, lista „Dzisiaj” z „Zalicz”, stan pusty (Filip) – PB07
- ☑ Nowy cel i edycja (10, 10a, 10c), walidacja, pytanie „Odrzucić nowy cel?” (10b) (Artur) – PB06, PB08 · edycja z menu w Celach i w szczegółach celu; powiadomienia i 10c doszły w Sprincie C
- ☑ Zaliczenie optymistyczne z limitem 10 s, obsługą 409 i błędem sieci „Spróbuj ponownie” (07b, 07c) (Krzysztof, Oskar) – PB09, PB12
- ☑ Cofnięcie dzisiejszego wpisu z arkuszem (07a) i blokada starszych (09a) (Oskar) – PB10 · na Starcie i w szczegółach celu (09)
- ☑ Naliczanie pominięć przy pobieraniu danych (bez dnia utworzenia celu) (Oskar) – PB13
- ☑ Tło zależne od S (tryby S0 / S50 / S100) i kontrast ≥ 4,5:1 (Filip) – PB14, PB15

**Gotowe, gdy:** S1, S2 i S5 przechodzą na telefonie, a liczby zgadzają się z tabelą danych testowych.

Stan 15.12: S1, S2, S5 i stan C po 3 dobach przerwy przechodzą w symulatorze iOS na lokalnym serwerze z naszymi migracjami, z liczbami jak w README. Brakuje przejścia na telefonie z `sit1-dev`.

## Sprint C – komplet M (4–8.01)

- ☑ Statystyki (12, 12a): tydzień / miesiąc / rok, liczniki z funkcji SQL (Filip) – PB18 · migracja `20261217000000_period_summary.sql` jest na SIT1-Dev (PR #3); liczby kontrolne z SPRINT_C.md zgadzają się w testach i na lokalnym PostgreSQL
- ☑ Szczegóły celu (09) i Cele (11) z menu (Artur) – PB08 · menu w dymku przy karcie celu; dotknięcie celu na Starcie otwiera szczegóły
- ◐ NotificationService: planowanie, zmiana, anulowanie, ponawianie 1/2/4 s, brak zgody (10c), uzgadnianie przy starcie (Artur) – PB16, PB17, PB19 · kod i testy na atrapie w `dev`; brakuje próby na APK, także po restarcie telefonu
- ◐ Usunięcie konta: Edge Function `delete-account`, dialog w Profilu (15) (Krzysztof) – PB23 · funkcja jest na SIT1-Dev (PR #3); brakuje testu na dwóch kontach
- ☑ Pomoc „Jak liczymy postęp” (16) (Filip) – PB20 · nazwa z SWS; w Figmie (16) poprawiona 22.12
- ◐ Test wydajności 100 celów / 10 000 wpisów ≤ 2 s (Krzysztof) – PB26 · `npm run seed:perf` i [docs/TEST_WYDAJNOSCI.md](docs/TEST_WYDAJNOSCI.md); tabela wyników jeszcze pusta, pomiar na telefonie do zrobienia
- ◐ APK z EAS (preview), instrukcja w README (Artur) – PB27 · `eas.json` i README gotowe; w `app.json` nie ma jeszcze `projectId` z `eas init`, więc build przed nami
- ☑ Jeśli starczy czasu: wykres (F15) i Historia z kalendarzem (13, F17) – PB21, PB22 · zrobione razem z wyglądem z Figmy (niżej)

**Gotowe, gdy:** wszystkie wymagania M działają w APK; zakres zamrożony.

Stan 21.12: Sprint C jest w `dev` (PR #3, 17.12). Lint, typy i 144 testy przechodzą. Według PR #3 migracje i funkcja `delete-account` są na SIT1-Dev. Do zamknięcia brakuje prób na telefonie:

1. Artur: `eas init`, build APK według README, potem S1–S5 na Androidzie i emulatorze oraz przypomnienia po restarcie telefonu.
2. Krzysztof: test usunięcia konta na dwóch kontach i 5 pomiarów szybkości.

## Wygląd jak w Figmie (po Sprincie C, przed zamrożeniem 8.01)

Demo robimy na iPhonie (iOS 26), więc tam jest prawdziwe liquid glass (`expo-glass-effect`). Android i starszy iOS dostają ten sam układ z bielą 88% zamiast szkła (SWS F14). SWS ma pierwszeństwo przed Figmą, więc nie robimy: wyszukiwarki, osobnych kolorów celów, Face ID, pola „Imię”, ekranów 04, 05, 14 i 17, dzwonka na Starcie, ustawień godziny, kolorów i języka w Profilu, archiwum celów ani „Nie pamiętasz hasła?” (F03 to C).

- ☑ Start (07, 08): plamy w tle, awatar, „?”, Statystyki, szybkie akcje Zalicz / Dodaj cel / Historia, arkusz „Dzień zaliczony” (Filip) – PB07, PB14 · sprawdzone w symulatorze iOS 26 (PR #3, #4)
- ☑ Pływający szklany pasek zakładek z ikonami i „+” (Filip) – PB14 · sprawdzone w symulatorze iOS 26
- ☑ Cele (11) z menu z ikonami, Statystyki (12) ze słupkami dni, Profil (15), Szczegóły (09), Pomoc (16), formularz celu (10), logowanie i rejestracja (01–03) (Filip) – PB14 · sprawdzone w symulatorze iOS 26; na logowaniu i rejestracji dolne plamy są mniejsze niż w Figmie ze względu na kontrast linku
- ☑ Wykres wskaźnika celu (F15) w Szczegółach i Historia z kalendarzem ✓ / ✕ (13, F17) – PB21, PB22 · sprawdzone w symulatorze; odczyt wpisów przez API ma limit 1000 wierszy (ok. 30 celów na miesiąc)
- ☐ Próba na iPhonie z iOS 26 i na telefonie z Androidem (Filip, Artur)

Porównanie z Figmą 21.12 (ekrany z `dev` uruchomione w przeglądarce obok ramek z Figmy; szkło na iOS sprawdzone tylko w kodzie):

- ☐ Szkło w miejscach, które w Figmie są podpisane „(liquid glass)”, a w aplikacji go nie mają nawet na iOS 26: arkusze 07a, 08 i 09a (`Sheet.tsx`) i menu celu 11 (`goals.tsx`) są pełną bielą, a formularz celu 10 (`GoalForm.tsx`) stoi na zwykłym tle ekranu
- ☑ Elementy z Figmy, których nie ma w aplikacji: karta „Witaj po przerwie” (07d), konfetti (08) i propozycje celów (06) usunięte z Figmy 22.12, nie robimy ich. Przycisk „Pokaż październik 2026” w pustym okresie (12a) zostaje w prototypie; w aplikacji wraca się strzałką
- ☑ Liczby i teksty w Figmie, poprawione 22.12: 07d ma 100,8 pkt, spadek o 12,9 pkt i Kolory 35% (stan C, trzy doby przerwy; wcześniejszy wpis z 104,9 pkt był błędny); 08 „+4,4 pkt”; 12a „14 października”; 16 nazwa i reguła Kolorów. Doszły ✓ i ✕ w kalendarzu, stany zapisywania i brakujące połączenia, zniknęły elementy spoza SWS (A09)

## Pilotaż i odbiór (9–17.01)

- ☐ Pilotaż z 5 osobami spoza zespołu; ta sama sesja służy jako test Figmy dla ICK (Oskar) – PB25, PB29
- ☐ TF01–TF13 i T05-01…T05-08 z rzeczywistymi wynikami (Artur) – PB24
- ☐ `supabase db dump` i próba odtworzenia T05-08 (Krzysztof)
- ☐ Poprawki po teście, PDF ICK do 10 plansz, demo BYT (cały zespół)

---

## Ryzyka harmonogramu

- **Święta w Sprincie B.** Rdzeń (S1, S2, S5) ma pierwszeństwo przed wszystkim innym; wykres i kalendarz są pierwsze do wycięcia.
- **Brak doświadczenia z RN i Supabase (WPP R02).** Pierwszy pionowy przyrost: logowanie → lista → Zalicz.
- **Pilotaż wymaga gotowej aplikacji 08.01.** Jeśli M3 się przesunie, pilotaż skracamy do 11–13.01, ale test Figmy dla ICK robimy niezależnie od stanu aplikacji.
- **Supabase Free zasypia po tygodniu bez ruchu (R05).** Przed pilotażem i demo sprawdzamy projekt.
- **Strefa czasowa i północ (R10, R13).** Cała logika doby w `src/domain` z testami brzegowymi, w tym zmianą czasu.
