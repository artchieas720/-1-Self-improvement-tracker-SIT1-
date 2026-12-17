-- Test szybkości NF07 (C6): konto z 100 celami i 10 000 wpisów. Opis pomiaru: docs/TEST_WYDAJNOSCI.md.
-- Uruchomienie: `npm run seed:perf`. Konto wydajnosc@przyklad.test trzeba wcześniej założyć w aplikacji.
-- Osobne konto, więc dane Oli zostają. Ponowne uruchomienie kasuje cele tego konta i tworzy je od nowa.
--
-- Każdy cel powstał 100 dób temu i ma wpis za każdą dobę od dnia utworzenia do wczoraj (100 wpisów),
-- więc aplikacja nie musi niczego dopisywać (F11) i mierzymy sam odczyt. Co trzecia doba to
-- pominięcie, reszta to wykonania. Na dziś nie ma wpisów, więc da się też zaliczać.
DO $$
DECLARE
    konto uuid := (SELECT id FROM auth.users WHERE email = 'wydajnosc@przyklad.test');
    dzis date := (now() AT TIME ZONE 'Europe/Warsaw')::date;
BEGIN
    IF konto IS NULL THEN
        RAISE EXCEPTION 'Najpierw załóż w aplikacji konto wydajnosc@przyklad.test';
    END IF;
    DELETE FROM public.goals WHERE user_id = konto;

    INSERT INTO public.goals (user_id, name, reminder_time, created_on, created_at)
    SELECT konto,
           format('Cel testowy %s', lpad(n::text, 3, '0')),
           NULL,
           dzis - 100,
           now() - interval '100 days' + n * interval '1 second'
    FROM generate_series(1, 100) AS n;

    -- Wyzwalacz przepuszcza done tylko za dziś ± 1 dobę, a tu wstawiamy historię. Wyłączenie trwa
    -- tylko w tej transakcji (tak samo jak w supabase/demo-ola.sql).
    ALTER TABLE public.entries DISABLE TRIGGER entries_check_day;
    INSERT INTO public.entries (goal_id, user_id, day, type)
    SELECT g.id, konto, dzis - 100 + d,
           CASE WHEN (d + g.nr) % 3 = 0 THEN 'missed' ELSE 'done' END::public.entry_type
    FROM (SELECT id, row_number() OVER (ORDER BY created_at) AS nr
          FROM public.goals WHERE user_id = konto) AS g
    CROSS JOIN generate_series(0, 99) AS d;
    ALTER TABLE public.entries ENABLE TRIGGER entries_check_day;

    IF (SELECT count(*) FROM public.entries WHERE user_id = konto) <> 10000 THEN
        RAISE EXCEPTION 'Oczekiwano 10 000 wpisów';
    END IF;
END;
$$;
