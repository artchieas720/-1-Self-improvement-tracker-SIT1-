-- Konto demonstracyjne Oli w stanie A (README „Dane testowe”): 111,5 pkt, Kolory 44%, zaliczone 2 z 4.
-- Uruchomienie: `npm run seed`. Konto ola@przyklad.test trzeba wcześniej założyć w aplikacji.
-- Daty są przesunięte tak, że 25.10.2026 to dziś. Ponowne uruchomienie kasuje cele Oli i tworzy je od nowa.
DO $$
DECLARE
    ola uuid := (SELECT id FROM auth.users WHERE email = 'ola@przyklad.test');
    przesuniecie int := (now() AT TIME ZONE 'Europe/Warsaw')::date - DATE '2026-10-25';
    cel record;
    nowy uuid;
BEGIN
    IF ola IS NULL THEN
        RAISE EXCEPTION 'Najpierw załóż w aplikacji konto ola@przyklad.test';
    END IF;
    DELETE FROM public.goals WHERE user_id = ola;

    -- Wyzwalacz przepuszcza done tylko za dziś ± 1 doba, a tu wstawiamy historię. Wyłączenie trwa tylko w tej transakcji.
    ALTER TABLE public.entries DISABLE TRIGGER entries_check_day;
    FOR cel IN
        SELECT * FROM (VALUES
            ('Nauka hiszpańskiego', TIME '07:30', 14, ARRAY[14,15,16,18,19,20,22,23,24,25], ARRAY[17,21]),
            ('Trening siłowy',      TIME '18:00', 16, ARRAY[18,20,23],                      ARRAY[17,19,21,22,24]),
            ('Czytanie 20 stron',   NULL,         19, ARRAY[19,20,22,23,24,25],             ARRAY[21]),
            ('Medytacja 10 min',    TIME '21:30', 23, ARRAY[23],                            ARRAY[24])
        ) AS t(nazwa, przypomnienie, od, wykonane, pominiete)
    LOOP
        INSERT INTO public.goals (user_id, name, reminder_time, created_on, created_at)
        VALUES (ola, cel.nazwa, cel.przypomnienie,
                DATE '2026-10-01' + cel.od - 1 + przesuniecie,
                DATE '2026-10-01' + cel.od - 1 + przesuniecie)
        RETURNING id INTO nowy;
        INSERT INTO public.entries (goal_id, user_id, day, type)
        SELECT nowy, ola, DATE '2026-10-01' + d - 1 + przesuniecie, 'done'::public.entry_type FROM unnest(cel.wykonane) AS d
        UNION ALL
        SELECT nowy, ola, DATE '2026-10-01' + d - 1 + przesuniecie, 'missed'::public.entry_type FROM unnest(cel.pominiete) AS d;
    END LOOP;
    ALTER TABLE public.entries ENABLE TRIGGER entries_check_day;
END;
$$;
