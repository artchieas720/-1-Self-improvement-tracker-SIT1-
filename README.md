# „1%” – Self-improvement tracker (SIT1%)

Aplikacja mobilna (Android i iOS) do codziennych celów. Każde zaliczenie podnosi wynik o 1%, każde pominięcie obniża go o 1%, a przerwa nigdy nie zeruje postępu.

Projekt zespołu Gr52 (PJATK Gdańsk, semestr 5 SN): **BYT** – działająca aplikacja (KP v1, DZW v2.2, SWS v2.2, WPP v2.2, R05 v2.2) oraz **ICK** – prototyp w Figmie.

- Repozytorium: https://github.com/artchieas720/-1-Self-improvement-tracker-SIT1-
- Prototyp: Figma „1% – SIT1% ekrany aplikacji” – https://www.figma.com/design/aOzk9PWbPqPTUmevzTJpTs
- Wymagania: SWS v2.2 (identyfikatory F01–F20, NF01–NF13, I01–I04); w razie sprzeczności SWS ma pierwszeństwo przed README
- Wersja: `1.0.0` w `package.json` i `app.json`, kod jest w gałęzi `main`, zmiany opisuje [CHANGELOG.md](CHANGELOG.md). Tagu jeszcze nie ma, a pakietu APK nie udało się zbudować w terminie: na telefonie aplikacja działa w Expo Go

---

## Stos technologiczny

| Warstwa | Technologia |
|---|---|
| Aplikacja | React Native 0.88 + Expo SDK 58 (wymóg SWS: 52+), TypeScript (`strict`) |
| Nawigacja | Expo Router – 4 zakładki: Start, Cele, Statystyki, Profil |
| Backend | Supabase (region UE): Auth e-mail + hasło, PostgreSQL z RLS, Edge Function `delete-account` |
| Dane | `@supabase/supabase-js`, TanStack Query (optymistyczne mutacje, limit 10 s) |
| Powiadomienia | `expo-notifications` przez adapter `NotificationService`, mapa `goalId → notificationId` w AsyncStorage |
| Testy | Jest (`src/domain` ≥ 80% linii), Edge Function w `deno test` |
| Jakość | ESLint, Prettier, `tsc --noEmit`, GitHub Actions |
| Uruchamianie | Expo Go na telefonie, symulator iOS, emulator Androida; EAS Build → APK jest skonfigurowany, ale pakiet nie powstał |

---

## Uruchomienie

Wymagania: Node.js 22.13+, 24.3+ albo 26+, npm, Expo Go na telefonie albo emulator Androida, Supabase CLI.

```bash
git clone https://github.com/artchieas720/-1-Self-improvement-tracker-SIT1-.git sit1
cd sit1
npm install
cp .env.example .env        # uzupełnij klucze Supabase (sit1-dev)
npx supabase link --project-ref <ref sit1-dev>   # raz, potrzebne hasło bazy
npx supabase db push --remote   # migracje z supabase/migrations na sit1-dev
npx expo start              # zeskanuj kod QR w Expo Go
```

Plik `.env` (nie trafia do repozytorium):

```
EXPO_PUBLIC_SUPABASE_URL=https://<projekt>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon key>
```

Klucz serwisowy Supabase jest tylko w sekretach Edge Function, nigdy w aplikacji.

Zespół używa jednego projektu, `sit1-dev`: do pracy, testów, pilotażu i demo. Ustawienia w panelu Supabase (raz, przy zakładaniu): region UE, u nas `eu-north-1` (ŚD04); Authentication → Email → **Confirm email = OFF** (K-06) i minimalna długość hasła 8 (F01). Lokalnie to samo ustawia `supabase/config.jsonc`.

Projekt na planie Free zasypia po tygodniu bez ruchu (ryzyko R05). Gdy aplikacja pokazuje „Nie udało się pobrać celów” mimo działającego Internetu, otwórz projekt w panelu Supabase. Jeśli jest wstrzymany, wybierz **Restore project** i poczekaj, aż będzie aktywny. Sprawdź to dzień przed pilotażem i przed demo.

| Polecenie | Co robi |
|---|---|
| `npm run lint` | ESLint |
| `npm run typecheck` | sprawdzenie typów |
| `npm test` | testy jednostkowe (domena) |
| `npm run seed` | konto demonstracyjne w stanie A (dane poniżej) na `sit1-dev`; najpierw załóż w aplikacji konto `ola@przyklad.test`. Kasuje cele Oli i tworzy je od nowa, z datami liczonymi od dziś |
| `npm run seed:perf` | konto `wydajnosc@przyklad.test` ze 100 celami i 10 000 wpisów do testu szybkości NF07 ([docs/TEST_WYDAJNOSCI.md](docs/TEST_WYDAJNOSCI.md)); najpierw załóż to konto w aplikacji |
| `npx supabase functions deploy delete-account` | wgranie Edge Function usuwającej konto (F04) na `sit1-dev` |
| `npx eas-cli@latest build -p android --profile preview` | APK do testów (opis niżej) |

---

## APK (Android)

Stan z 28.12.2026: pakietu nie udało się zbudować w terminie, więc linku do instalacji nie ma. Instrukcja zostaje na później; do tego czasu aplikację uruchamia się w Expo Go (rozdział „Uruchomienie”).

### Instalacja – dla testera

1. Na telefonie z Androidem otwórz link do aplikacji, który dostaniesz od zespołu (strona expo.dev z przyciskiem **Install**). Możesz też zeskanować aparatem kod QR z tej strony.
2. Dotknij **Install**, a potem otwórz pobrany plik `.apk`.
3. Telefon zapyta, czy zezwolić przeglądarce na instalowanie aplikacji. Włącz **Zezwalaj z tego źródła**, wróć i dotknij **Zainstaluj**. Gdy pojawi się ostrzeżenie Play Protect, wybierz **Zainstaluj mimo to**: aplikacji nie ma w Sklepie Play.
4. Otwórz aplikację **1%** i załóż konto: dowolny e-mail i hasło z co najmniej 8 znakami. E-maila nie trzeba potwierdzać.
5. Przy pierwszym zapisie celu z godziną przypomnienia telefon zapyta o zgodę na powiadomienia. Bez zgody aplikacja działa, tylko przypomnienia nie przychodzą.

Odinstalowanie: przytrzymaj ikonę i wybierz **Odinstaluj**. Konto razem z danymi usuwasz w aplikacji: Profil → Usuń konto.

### Budowanie – dla zespołu

Potrzebne jest konto Expo (expo.dev); buduje Artur (ROADMAP, PB27). Adres Supabase i klucz publiczny idą do zmiennych EAS, bo plik `.env` nie trafia ani do repozytorium, ani do buildu.

```bash
npx eas-cli@latest login
npx eas-cli@latest init    # raz: łączy projekt z kontem Expo i dopisuje projectId do app.json – zacommituj tę zmianę
npx eas-cli@latest env:set --environment preview --visibility plaintext --name EXPO_PUBLIC_SUPABASE_URL --value https://<projekt>.supabase.co
npx eas-cli@latest env:set --environment preview --visibility plaintext --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value <klucz publiczny>
npx eas-cli@latest build -p android --profile preview
```

- Profil `preview` w `eas.json`: plik APK, dystrybucja wewnętrzna, zmienne ze środowiska `preview` w EAS.
- Po zakończeniu buildu EAS pokazuje link i kod QR. Ten link dostają testerzy (punkt 1 wyżej).
- Do zmiennych `EXPO_PUBLIC_*` wpisujesz tylko adres projektu i klucz publiczny. Wszystko z tym przedrostkiem da się odczytać ze zbudowanej aplikacji, więc klucz `service_role` / `secret` nigdy tam nie trafia.
- Starsze wersje EAS CLI mają `env:create` zamiast `env:set`, z tymi samymi opcjami.
- Identyfikator aplikacji to `pl.pjatk.gr52.sit1` (`android.package` w `app.json`). Jeśli chcecie inny, zmieńcie go przed pierwszym buildem: później zmiana oznacza nową aplikację na telefonach.
- APK łączy się z projektem, którego adres wpiszesz w zmiennych, czyli z `sit1-dev`.
- Po buildzie: scenariusze S1–S5 na telefonie z Androidem i na emulatorze, przypomnienie także po restarcie telefonu, oraz test szybkości z [docs/TEST_WYDAJNOSCI.md](docs/TEST_WYDAJNOSCI.md).

---

## Struktura katalogów

Numery w nawiasach to ekrany Hi-Fi z Figmy.

```
app/
  (auth)/welcome.tsx       01 Powitanie, 04 Jak to działa
  (auth)/login.tsx         02 Logowanie (e-mail + hasło)
  (auth)/register.tsx      03 Rejestracja (e-mail, hasło, klauzula RODO – jeden krok)
  (tabs)/index.tsx         06–08 Start: wskaźnik ogólny, Kolory, lista „Dzisiaj” z „Zalicz”
  (tabs)/goals.tsx         11 Cele: lista z menu (edycja, przypomnienie, statystyki, usunięcie)
  (tabs)/stats.tsx         12 Statystyki: tydzień / miesiąc / rok
  (tabs)/profile.tsx       15 Profil: e-mail, powiadomienia, pomoc, wyloguj, usuń konto
  goal/new.tsx             10 Nowy cel
  goal/[id]/index.tsx      09 Szczegóły celu
  goal/[id]/edit.tsx       10c Edycja celu
  history.tsx              13 Historia: kalendarz ✓ / ✕ (F17)
  help.tsx                 16 Jak liczymy postęp
src/
  domain/                  czyste funkcje TS, zero importów RN i Supabase
  logic/                   hooki koordynujące
  data/                    repozytoria supabase-js, TanStack Query, NotificationService
  ui/                      komponenty, ThemeContext, strings.pl.ts (słownik NF12)
supabase/migrations/       schemat, RLS, wyzwalacze, funkcje get_goals_summary / get_daily_done_days / get_period_summary
supabase/functions/delete-account/   usunięcie konta: index.ts, testy w index.test.ts
supabase/demo-ola.sql, perf-100x100.sql   dane testowe (npm run seed, npm run seed:perf)
docs/TEST_WYDAJNOSCI.md    procedura i wyniki testu szybkości NF07
__tests__/
```

Ekrany 05 (zgoda) i 14 (powiadomienie) obsługuje system. Ekran 17 to tylko symulacja ustawień telefonu w prototypie.

---

## Reguły domeny

Kod musi się zgadzać z SWS v2.2 i kartami ICK co do znaku.

### Doba i wpisy
- Doba według **strefy czasowej telefonu**, od 00:00 do 23:59.
- Cel można zaliczyć **raz na dobę** (`UNIQUE(goal_id, day)`, ponowny zapis zwraca 409 i jest traktowany jako sukces).
- Dla każdej zakończonej doby bez zaliczenia aplikacja dopisuje wpis `missed` (batch `INSERT … ON CONFLICT DO NOTHING`, K-07).
- **Dzień utworzenia celu nie jest liczony jako pominięcie** – pominięcia od dnia następnego.
- Cofnąć można tylko dzisiejszy wpis `done` („Cofnij wykonanie”, arkusz z nazwą celu).
- Usunięcie celu kasuje jego wpisy (kaskada) i anuluje przypomnienie.

### Wskaźnik celu i wskaźnik ogólny
```
wskaźnik celu    = 100 × 1,01^w × 0,99^p     (w, p – wpisy tego celu)
wskaźnik ogólny  = 100 × 1,01^W × 0,99^P     (W, P – wpisy wszystkich celów, „jeden wór”, K-01)
```
- Nowe konto: 100,0 pkt. **Dodanie celu nie zmienia wskaźnika ogólnego.**
- Wynik nigdy nie spada do zera.

### Kolory (S, 0–100%)
- Doba z co najmniej jednym `done`: **+5 p.p.** (raz na dobę).
- Zakończona doba bez żadnego `done`, w której istniał cel utworzony wcześniej: **−3 p.p.** (K-09).
- Nigdy poniżej **50% S_max**, nigdy powyżej 100%.

### Wyświetlanie
- Pełna wartość w obliczeniach, na ekranie jedno miejsce po przecinku („111,5 pkt”).
- Zmiana = różnica **wyświetlanych** wartości (`round1(po) − round1(przed)`), podawana w pkt. Znak % tylko dla Kolorów.

### Walidacja
- Nazwa celu 1–50 znaków po `btrim`, opis do 300, godzina `GG:MM` albo brak.
- Hasło co najmniej 8 znaków. Brak zgody na powiadomienia nie blokuje zapisu celu.

### Słownik etykiet (`strings.pl.ts`, NF12)
„Zalicz” · „Zaliczone dziś” · „Do wykonania dziś” · „Cofnij wykonanie” · „Dodaj cel” · „Zapisz cel” / „Zapisz zmiany” · „Usuń cel” · „Usuń konto” · „Spróbuj ponownie” · „Wyloguj się” · „Wskaźnik celu” · „Wskaźnik ogólny” · „Kolory”

### Poza zakresem v1.0 (SWS WO05)
Face ID, pole „Imię”, kolor celu, częstotliwości inne niż codzienna, wyszukiwarka, akcje w tle na ekranie blokady, tryb offline z kolejką zapisów.

---

## Model danych

Pełny schemat: `BYT_Gr52_SIT1_diagramy_v2.2.zip` → `ERD_SIT1_v2.2.sql` (stan po wszystkich migracjach).

```sql
public.goals   (id uuid PK, user_id uuid FK → auth.users ON DELETE CASCADE,
                name text CHECK (char_length(btrim(name)) BETWEEN 1 AND 50),
                description text NULL CHECK (char_length(description) <= 300),
                reminder_time time NULL, created_on date, created_at timestamptz,
                UNIQUE (id, user_id))
public.entries (id uuid PK, goal_id uuid, user_id uuid,
                day date, type entry_type ('done' | 'missed'), created_at timestamptz,
                UNIQUE (goal_id, day),
                FK (goal_id, user_id) → goals(id, user_id) ON DELETE CASCADE)
```

- RLS: `user_id = auth.uid()` dla odczytu i zapisu.
- Wskaźników i Kolorów **nie przechowujemy** – liczy je `src/domain` z liczników zwracanych przez `get_goals_summary(p_today)` i `get_daily_done_days()`. `get_goals_summary` zwraca też `known_days` (daty wpisów) dla celów, którym brakuje pominięć; brakujące doby wyznacza `brakujaceDoby`.
- Statystyki (F16) liczy `get_period_summary(p_from, p_to)`: wykonania i pominięcia każdego celu w okresie. Granice tygodnia (od poniedziałku), miesiąca i roku wyznacza `src/domain/okres.ts`.
- Nowa tabela wymaga w migracji jawnego `GRANT … TO authenticated`; bez niego API zwraca 42501.

### Edge Function `delete-account` (F04)

- Kogo usunąć, funkcja bierze wyłącznie ze sprawdzonego tokenu z nagłówka `Authorization`; żadnego id z treści żądania. Odpowiedzi: 200 usunięto, 401 zły token albo konta już nie ma, 500 błąd.
- Klucz serwisowy czyta ze zmiennych, które Supabase ustawia funkcji sam: `SUPABASE_SECRET_KEYS` (klucz `default`), a w projektach na starszych kluczach `SUPABASE_SERVICE_ROLE_KEY`. Nie trzeba niczego dopisywać w sekretach.
- Testy (Deno, bez prawdziwego Supabase): `cd supabase/functions/delete-account && npx deno test --allow-env`.

---

## Dane testowe (seed, zgodne z Figmą i scenariuszami S1–S5)

Konto Ola, `ola@przyklad.test`, od 14.10.2026. Cele: **ES** Nauka hiszpańskiego (od 14.10), **TR** Trening siłowy (od 16.10), **CZ** Czytanie 20 stron (od 19.10), **ME** Medytacja 10 min (od 23.10). Doby bez żadnego zaliczenia: 17.10 i 21.10.

| Stan | Moment | Oczekiwany wynik |
|---|---|---|
| 0 | 14.10, nowe konto | 100,0 pkt, Kolory 0% |
| A0 | 25.10 rano, nic nie zaliczone | ogólny 109,3 pkt (W 18, P 9), Kolory 39%, ES 107,2 |
| A0 + ES | pierwsze zaliczenie dnia (T05-01) | ES 108,3, ogólny 110,4, Kolory 44% |
| A | 25.10, zaliczone 2 z 4 | ogólny 111,5 (+2,2 pkt dziś), Kolory 44%; ES 108,3, CZ 105,1, TR 98,0, ME 100,0 |
| A + S2 | zaliczony TR | TR 99,0, ogólny 112,6, Kolory 44% |
| A + S5 | cofnięte CZ | CZ 104,0 (100 × 1,01⁵ × 0,99 = 104,04999…), ogólny 110,4, Kolory 44% |
| 25.10 4 z 4 | komplet | ogólny 113,7 |
| C | 29.10, po 3 dobach bez zaliczeń | ogólny 100,8, ES 105,0, Kolory 35% (minimum 22%) |

Te liczby są gotowymi przypadkami testowymi dla `src/domain`.

`npm run seed` tworzy tylko stan A. Pozostałe stany (baza `sit1-dev` jest wspólna, więc uprzedź zespół):

- **0:** załóż nowe konto w aplikacji.
- **A0:** uruchom seed, a potem cofnij w aplikacji dzisiejsze zaliczenia hiszpańskiego i czytania.
- **C:** w kopii `supabase/demo-ola.sql` zmień `DATE '2026-10-25'` na `DATE '2026-10-29'`, dopisz `25` do wykonań Treningu i Medytacji i uruchom kopię przez `npx supabase db query --remote --file <kopia>`. Trzy pominięte doby aplikacja dopisze sama przy uruchomieniu.

---

## Znane ograniczenia (stan z 28.12.2026)

- Nie ma resetu hasła (F03, planowany na v1.1).
- Nie ma pakietu APK (nie udało się go zbudować w terminie) ani paczki iOS (K-08): na obu systemach aplikacja działa przez Expo Go. Liquid glass widać od iOS 26.
- Historia i słupki dni czytają najwyżej 1000 wpisów naraz, czyli ok. 30 celów na miesiąc. To odstępstwo od NF07, opisane w SWS v2.2. Lista celów, wskaźniki i liczby okresu liczy baza, więc ich to nie dotyczy.
- Zapisy wymagają Internetu: nie ma kolejki offline (WO05), zostaje „Spróbuj ponownie”.
- Próby na telefonie są zaliczone, a pilotaż przeszło 5 osób bez problemów (28.12.2026). Wyniki są w kartach BYT 07 i 08.

---

## Zasady pracy

- `main` zawsze działa; gałęzie `feature/<nazwa>` od `dev` i PR do `dev`, a po sprincie PR z `dev` do `main`; PR z jedną recenzją (zastępca obszaru, WPP tab. 15).
- Conventional Commits, tagi SemVer, `CHANGELOG.md`.
- Przed PR: `npm run lint && npm run typecheck && npm test`.
- Etykiety tylko ze `strings.pl.ts`, kolory i rozmiary tylko z `ThemeContext` (system wizualny v2 z ICK zajęcia 5 i 7).

## Zespół (obszary, WPP v2.2)

Każdy pracował nad wszystkimi częściami projektu. Tabela pokazuje, kto prowadzi dany obszar i kto go zastępuje.

| Osoba | Obszar | Zastępstwo |
|---|---|---|
| Krzysztof Lipiec | koordynacja, Supabase: migracje, RLS, Auth, Edge Function, repozytoria danych | Oskar Bielecki |
| Oskar Bielecki | `src/domain` i testy jednostkowe, kontrakty API, test użyteczności | Krzysztof Lipiec |
| Filip Szlagowski | `app/`, `src/ui`, ThemeContext, komponenty | Artur Szczepaniak |
| Artur Szczepaniak | NotificationService, EAS Build, testy TF01–TF13, README; pomoc przy ekranach z Hi-Fi | Filip Szlagowski |

Plan prac: [ROADMAP.md](ROADMAP.md).
