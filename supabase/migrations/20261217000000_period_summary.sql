-- F16, NF07 (ekrany 12 i 12a): liczba wykonań i pominięć każdego celu w okresie od p_from do p_to włącznie.
-- Liczy baza, bo API obcina zwykły odczyt do 1000 wierszy, a konto może mieć 10 000 wpisów.
-- Granice okresu (tydzień od poniedziałku, miesiąc, rok) wyznacza src/domain/okres.ts.
-- Zwraca każdy cel konta, także ten bez wpisów w okresie (0 / 0), tak jak w tabeli z SPRINT_C.md.

CREATE FUNCTION public.get_period_summary(p_from date, p_to date)
RETURNS TABLE (
    goal_id uuid,
    done_count bigint,
    missed_count bigint
) LANGUAGE sql STABLE SECURITY INVOKER SET search_path = '' AS $$
    SELECT g.id,
           COUNT(*) FILTER (WHERE e.type = 'done') AS done_count,
           COUNT(*) FILTER (WHERE e.type = 'missed') AS missed_count
    FROM public.goals g
    LEFT JOIN public.entries e ON e.goal_id = g.id AND e.day BETWEEN p_from AND p_to
    WHERE g.user_id = auth.uid()
    GROUP BY g.id
    ORDER BY g.created_at;
$$;

-- Jawnie, bo projekt Supabase może nie nadawać uprawnień nowym obiektom sam (jak przy tabelach).
GRANT EXECUTE ON FUNCTION public.get_period_summary(date, date) TO authenticated;
