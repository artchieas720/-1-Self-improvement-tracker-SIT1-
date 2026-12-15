-- F11, K-07: get_goals_summary mówi też, które cele mają nieuzupełnione pominięcia.
-- known_days = daty istniejących wpisów, ale tylko gdy między created_on a p_today jest luka (inaczej NULL).
-- Brakujące doby dalej wyznacza src/domain (brakujaceDoby). Zmiana kolumn wyniku wymaga DROP + CREATE.

DROP FUNCTION public.get_goals_summary(date);

CREATE FUNCTION public.get_goals_summary(p_today date)
RETURNS TABLE (
    goal_id uuid,
    name text,
    description text,
    reminder_time time,
    created_on date,
    done_count bigint,
    missed_count bigint,
    today_done boolean,
    today_entry_id uuid,
    known_days date[]
) LANGUAGE sql STABLE SECURITY INVOKER SET search_path = '' AS $$
    SELECT g.id, g.name, g.description, g.reminder_time, g.created_on,
           COUNT(*) FILTER (WHERE e.type = 'done') AS done_count,
           COUNT(*) FILTER (WHERE e.type = 'missed') AS missed_count,
           COALESCE(BOOL_OR(e.day = p_today AND e.type = 'done'), false) AS today_done,
           MAX(e.id::text) FILTER (WHERE e.day = p_today AND e.type = 'done')::uuid AS today_entry_id,
           CASE WHEN COUNT(*) FILTER (WHERE e.day > g.created_on AND e.day < p_today) < p_today - g.created_on - 1
                THEN COALESCE(array_agg(e.day) FILTER (WHERE e.day IS NOT NULL), '{}')
           END AS known_days
    FROM public.goals g
    LEFT JOIN public.entries e ON e.goal_id = g.id
    WHERE g.user_id = auth.uid()
    GROUP BY g.id
    ORDER BY g.created_at;
$$;
