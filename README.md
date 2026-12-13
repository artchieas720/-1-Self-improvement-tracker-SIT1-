# „1%” – Self-improvement tracker (SIT1%)

Aplikacja mobilna (Android i iOS) do codziennych celów. Każde zaliczenie podnosi wynik o 1%, każde pominięcie obniża go o 1%, a przerwa nigdy nie zeruje postępu.

Projekt zespołu Gr52 (PJATK Gdańsk, semestr 5 SN): Budowa i integracja systemów (aplikacja) oraz Interakcja człowiek–komputer (prototyp w Figmie).

- Prototyp: Figma „1% – SIT1% ekrany aplikacji” – https://www.figma.com/design/aOzk9PWbPqPTUmevzTJpTs
- Dokumentacja: DZW, SWS, WPP (BIS) oraz karty zajęć ICK 02–06 (wspólny folder na Dysku Google)

---

## Stos technologiczny

| Warstwa | Technologia |
|---|---|
| Aplikacja | React Native + Expo (SDK aktualne w chwili startu), TypeScript |
| Nawigacja | Expo Router (zakładki: Start, Cele, Statystyki, Profil) |
| Backend | Supabase: Auth (e-mail + hasło), Postgres, Row Level Security |
| Powiadomienia | `expo-notifications` – lokalne, planowane na telefonie |
| Stan i dane | TanStack Query (cache, ponawianie zapisu) |
| Testy | Jest + `@testing-library/react-native` |
| Jakość | ESLint, Prettier, `tsc --noEmit` |

---

## Uruchomienie

Wymagania: Node.js LTS, npm, aplikacja **Expo Go** na telefonie albo emulator Android / symulator iOS, konto Supabase.

```bash
git clone <adres-repozytorium>
cd sit1
npm install
cp .env.example .env        # uzupełnij klucze Supabase
npx expo start              # zeskanuj kod QR w Expo Go
```

Plik `.env` (nie commitujemy go):

```
EXPO_PUBLIC_SUPABASE_URL=https://<projekt>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon key>
```

Przydatne polecenia:

| Polecenie | Co robi |
|---|---|
| `npm run lint` | ESLint |
| `npm run typecheck` | sprawdzenie typów |
| `npm test` | testy jednostkowe (reguły wskaźnika i Kolorów) |
| `npx supabase db push` | wgranie migracji z `supabase/migrations` |

---

## Struktura katalogów

```
app/                      ekrany (Expo Router)
  (auth)/                 01 Powitanie, 02 Logowanie, 03 Rejestracja, 04 Jak to działa, 05 Zgoda na powiadomienia
  (tabs)/index.tsx        06/07 Start
  (tabs)/goals.tsx        11 Cele
  (tabs)/stats.tsx        12 Statystyki
  (tabs)/profile.tsx      15 Profil i ustawienia
  goal/[id].tsx           09 Szczegóły celu
  goal/new.tsx            10 Nowy cel (arkusz)
  history.tsx             13 Historia: kalendarz
  help.tsx                17 Jak działa wskaźnik
src/
  domain/                 czysta logika bez Reacta: wskaźnik, Kolory, doba, zaokrąglenia
  data/                   klient Supabase, zapytania, mutacje
  notifications/          planowanie i anulowanie przypomnień
  components/             Przycisk, Wiersz celu, Chip, Arkusz, Pasek zakładek…
  theme/                  tokeny z systemu wizualnego v2 (kolory, typografia, odstępy)
supabase/migrations/      schemat bazy i polityki RLS
__tests__/                testy domeny
```

Numery ekranów są takie same jak w Figmie (Hi-Fi 01–17). Ramki Lo-Fi mają prefiks `LF-` i nie trafiają do kodu.

---

## Reguły domeny (źródło prawdy)

Te same reguły są w kartach ICK (zajęcia 3, karta 8). Kod musi się z nimi zgadzać co do znaku.

### Doba
- Doba liczy się według **strefy czasowej telefonu**, od 00:00 do 23:59. Strefę zapisujemy w profilu.
- Każdy cel można zaliczyć **raz na dobę**. Ponowne dotknięcie nie dodaje punktów.
- Po północy każdy aktywny cel bez zaliczenia z minionej doby dostaje wpis **„Pominięte”**.
- Cofnąć można **tylko dzisiejsze** zaliczenie, do 23:59. Wpisy z poprzednich dni są zamknięte.
- **Otwarte:** czy dzień utworzenia celu liczy się jako pominięcie, jeśli tego dnia cel nie zostanie zaliczony. Dane testowe zakładają, że tak.

### Wskaźnik ogólny („jeden wór”)
```
W = liczba wszystkich zaliczeń (wszystkie cele)
P = liczba wszystkich pominięć (wszystkie cele)
wskaźnik ogólny = 100 × 1,01^W × 0,99^P
```
- Konto startuje od 100,0 pkt.
- **Dodanie celu nie zmienia wyniku.**
- Każdy cel ma też własny wskaźnik liczony tym samym wzorem tylko z jego wpisów (ekran 09).
- Wynik nigdy nie spada do zera.

### Kolory (nasycenie interfejsu, 0–100%)
- Dzień z **co najmniej jednym** zaliczeniem: **+5 p.p.**, naliczane raz na dobę przy pierwszym zaliczeniu.
- Dzień **bez żadnego** zaliczenia: **−3 p.p.**, naliczane po północy.
- Nigdy poniżej **połowy najwyższego osiągniętego poziomu**, nigdy powyżej 100%.
- Cofnięcie jedynego zaliczenia dnia cofa też +5 p.p.

### Zaokrąglenia i wyświetlanie
- Przechowujemy pełną wartość, pokazujemy **jedno miejsce po przecinku** („111,5 pkt”).
- Zmianę liczymy z **pokazanych** wartości: `round1(po) − round1(przed)`. Dzięki temu nie pojawia się „+1,1” obok 108,3 → 109,3.
- Zmiany pokazujemy w **pkt**. Znak % zostaje tylko dla Kolorów.

### Walidacja celu
- Nazwa: 1–50 znaków (wymagana).
- Opis: do 300 znaków (opcjonalny).
- Przypomnienie: godzina albo brak. Brak zgody na powiadomienia nie blokuje zapisu celu.

---

## Model danych (Supabase)

```sql
profiles  (id uuid PK = auth.users.id, display_name text, timezone text,
           created_at timestamptz)
goals     (id uuid PK, user_id uuid FK, name varchar(50) not null,
           description varchar(300), color text, reminder_time time null,
           created_at timestamptz, archived_at timestamptz null)
entries   (id uuid PK, goal_id uuid FK, user_id uuid FK,
           local_date date not null, status text check (status in ('done','skipped')),
           created_at timestamptz,
           unique (goal_id, local_date))
```

- Wskaźnika i Kolorów **nie przechowujemy**. Liczymy je z `entries` w `src/domain`, więc zawsze wychodzą tak samo.
- `unique (goal_id, local_date)` pilnuje zasady „raz na dobę” po stronie bazy.
- RLS: użytkownik widzi i zmienia wyłącznie wiersze, w których `user_id = auth.uid()`.
- Cofnięcie usuwa wpis `done` tylko wtedy, gdy `local_date` to dzisiejsza data w strefie użytkownika.

---

## Dane testowe (zgodne z Figmą i scenariuszami S1–S5)

Konto: Ola Nowak, `ola@przyklad.test`, konto od 14.10.2026.

| Stan | Data | Oczekiwany wynik |
|---|---|---|
| 0 | 14.10.2026, nowe konto | 100,0 pkt, Kolory 0% |
| A | 25.10.2026, zaliczone 2 z 4 | 111,5 pkt (+2,2 pkt dziś), Kolory 44%; ES 108,3, CZ 105,1, TR 98,0, ME 100,0 |
| A + S2 | zaliczony Trening | 112,6 pkt, Kolory 44% |
| A + S5 | cofnięte Czytanie | 110,4 pkt, CZ 104,1, Kolory 44% |
| 25.10 4 z 4 | komplet | 113,7 pkt |
| C | 29.10.2026, po 3 dniach bez zaliczeń | 100,8 pkt, ES 105,0, Kolory 35% (minimum 22%) |

Te liczby są gotowymi przypadkami testowymi dla `src/domain` (np. `indicator(20, 9) → 111,5`).

---

## Zasady pracy

- Gałęzie: `main` (działa zawsze), `feature/<krótka-nazwa>`. Zmiany wchodzą przez pull request z jedną recenzją.
- Commity po polsku, w trybie rozkazującym: „Dodaj arkusz cofnięcia zaliczenia”.
- Przed PR: `npm run lint && npm run typecheck && npm test`.
- Tokeny wizualne bierzemy tylko z `src/theme`, nie wpisujemy kolorów ani rozmiarów ręcznie w ekranach.

## Zespół

| Osoba | Obszar |
|---|---|
| Krzysztof Lipiec | koordynacja, dokumentacja, audyt |
| Filip Szlagowski | przepływy, system wizualny (`src/theme`, komponenty) |
| Oskar Bielecki | badania użytkowników, testy |
| Artur Szczepaniak | scenariusze, ekrany i prototyp |

Szczegółowy plan prac jest w [ROADMAP.md](ROADMAP.md).
