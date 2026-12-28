# Rejestr zmian

Format według [Keep a Changelog](https://keepachangelog.com/pl/1.1.0/), wersje SemVer. Tag `v1.0.0` dostanie wersja oddawana na odbiorze.

## 1.0.0 – nieoznaczona tagiem

### Dodane

- Rejestracja z klauzulą RODO, logowanie, sesja i wylogowanie (F01, F02) – PR #1
- Baza: schemat, RLS, wyzwalacze i funkcje `get_goals_summary`, `get_daily_done_days` (I02) – PR #1, #2
- Moduł domenowy: wskaźniki, Kolory i brakujące doby z testami na danych Oli (F11–F14) – PR #1
- Nowy cel i edycja, ekran Start z zaliczaniem i cofaniem, tło zależne od Kolorów (F05–F07, F09–F14) – PR #2
- Zakładka Cele, szczegóły i usuwanie celu (F08), statystyki z `get_period_summary` (F16), przypomnienia (F18–F20), usunięcie konta przez `delete-account` (F04), pomoc „Jak liczymy postęp” (NF12) – PR #3
- Konto do testu szybkości i procedura pomiaru (NF07), profil EAS `preview` – PR #3
- Wygląd z Figmy, wykres wskaźnika (F15) i Historia z kalendarzem (F17) – PR #4

### Zmienione

- Kolory tekstu pomocniczego, błędu, sukcesu i obrysu fokusu są takie same jak w Figmie i kartach ICK 5 i 7
- README i ROADMAP: wydanie dokumentów v2.2, jedno środowisko `sit1-dev`, stan z 28.12.2026

### Naprawione

- „Zaliczono” pojawia się dopiero po odesłanym wpisie, nie po samym 201 (BUG-07-01, I02-F09) – PR #5
- Pusty ekran po wylogowaniu (F02) – PR #2
- Start bez sieci z wygasłym tokenem nie wylogowuje (F02, I04) – PR #3

### Znane ograniczenia

- Pakietu APK nie udało się zbudować w terminie, aplikacja działa w Expo Go (odstępstwo od ŚD01 i ŚD05)
- Historia i słupki dni czytają najwyżej 1000 wpisów naraz (odstępstwo od NF07)
- Bez resetu hasła (F03) i kolejki zapisów offline (WO05)
