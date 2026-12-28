# Test szybkości (NF07, Sprint C – C6)

**Wymaganie:** na koncie ze 100 celami i 10 000 wpisów Start i Statystyki pokazują pełne dane
w najwyżej **2,0 s**, w każdym z 5 pomiarów, na telefonie przez Wi-Fi.

Wynik zapisujemy w tabeli na dole i w PR-ze.

## 1. Przygotowanie

1. W aplikacji załóż konto **`wydajnosc@przyklad.test`**. Nie używaj konta Oli: baza jest wspólna,
   a skrypt kasuje cele konta, na którym działa.
2. Osoba z dostępem do SIT1-Dev (Filip) uruchamia w folderze repo:

   ```bash
   npm run seed:perf
   ```

   Skrypt `supabase/perf-100x100.sql` usuwa cele tego konta i tworzy 100 celów po 100 wpisów
   (co trzecia doba to pominięcie, reszta to wykonania), od 100 dób temu do wczoraj. Na dziś nie ma
   wpisów, więc cele da się też zaliczać. Wyzwalacz `entries_check_day` jest wyłączony tylko na czas
   tej jednej transakcji, tak jak w `supabase/demo-ola.sql`.
3. Zainstaluj APK (README, „Instalacja APK”). Pomiary rób na APK, nie w Expo Go: tryb
   deweloperski jest wolniejszy. Gdy APK nie ma (stan z 28.12.2026), uruchom
   `npx expo start --no-dev --minify` i dopisz przy wyniku, że pomiar był w Expo Go.
4. Telefon na Wi-Fi, reszta aplikacji zamknięta.

## 2. Co mierzymy

Czas liczymy od dotknięcia do chwili, gdy na ekranie są pełne dane: liczby i lista, bez kręciołka.

| Pomiar | Od | Do |
|---|---|---|
| Start po zalogowaniu | dotknięcie „Zaloguj się” | wskaźnik ogólny i lista 100 celów |
| Start po powrocie do aplikacji | otwarcie aplikacji z listy ostatnich (dane się odświeżają) | brak banera „Brak połączenia”, liczby bez zmian |
| Statystyki – pierwsze otwarcie | dotknięcie zakładki Statystyki | liczby „Łącznie” i lista celów |
| Statystyki – rok | dotknięcie „Rok” | liczby za cały rok |

Najprościej: nagraj ekran wbudowanym nagrywaniem Androida i odczytaj czas z nagrania (klatka po
klatce w odtwarzaczu). Stoper w ręku daje błąd około 0,2 s, więc przy wyniku blisko 2 s powtórz
pomiar z nagrania.

Każdy pomiar 5 razy. Liczy się **najgorszy** z pięciu.

**Pomocniczo, w Expo Go albo buildzie deweloperskim:** konsola Metro wypisuje czas samego odczytu
z serwera, np. `[NF07] postęp: 0,84 s` i `[NF07] statystyki: 0,31 s` (`src/data/pomiar.ts`).
To nie zastępuje pomiaru na APK, bo nie obejmuje rysowania ekranu, ale pokazuje, ile zajmuje sieć.

## 3. Wyniki

Telefon: … · Android … · Wi-Fi: … · APK z dnia … · baza: SIT1-Dev · mierzył(a): …

| Pomiar | 1 | 2 | 3 | 4 | 5 | Najgorszy | ≤ 2,0 s |
|---|---|---|---|---|---|---|---|
| Start po zalogowaniu | | | | | | | |
| Start po powrocie do aplikacji | | | | | | | |
| Statystyki – pierwsze otwarcie | | | | | | | |
| Statystyki – rok | | | | | | | |

## 4. Punkt odniesienia z bazy

Na lokalnym PostgreSQL 16 z tymi samymi migracjami i danymi z `perf-100x100.sql` (17.12.2026)
funkcje liczą się w milisekundach, więc prawie cały czas na telefonie to sieć:

| Funkcja | Czas |
|---|---|
| `get_goals_summary` (100 celów, 10 000 wpisów) | ok. 6 ms |
| `get_daily_done_days` | ok. 2 ms |
| `get_period_summary`, miesiąc | ok. 1 ms |
| `get_period_summary`, rok | ok. 3 ms |

Start robi dwa odczyty naraz (`get_goals_summary` i `get_daily_done_days`), a Statystyki jeden
(`get_period_summary`) po danych Startu. Żaden nie pobiera pojedynczych wpisów, więc limit
1000 wierszy w API ich nie dotyczy.

Jeśli wynik na telefonie przekroczy 2 s, sprawdź najpierw w konsoli Metro, czy winny jest odczyt
(`[NF07]`), czy rysowanie listy.
