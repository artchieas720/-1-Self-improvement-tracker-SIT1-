-- SIT1% „1%” – schemat v2 (BYT_Gr52_SIT1_diagramy_v2.1.zip → ERD_SIT1_v2.sql) + reguły z SWS v2.1 I02, F09–F11.
-- Wskaźników i Kolorów nie przechowujemy: liczy je src/domain z liczników zwracanych przez funkcje niżej.

-- ─── Tabele (ERD_SIT1_v2.sql) ───────────────────────────────────────────────

CREATE TYPE public.entry_type AS ENUM ('done', 'missed');

CREATE TABLE public.goals (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 50),
    description text NULL CHECK (description IS NULL OR char_length(description) <= 300),
    reminder_time time NULL,
    created_on date NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (id, user_id)
);

CREATE TABLE public.entries (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    goal_id uuid NOT NULL,
    user_id uuid NOT NULL,
    day date NOT NULL,
    type public.entry_type NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (goal_id, day),
    FOREIGN KEY (goal_id, user_id) REFERENCES public.goals(id, user_id) ON DELETE CASCADE
);

CREATE INDEX idx_entries_user_day ON public.entries(user_id, day);

-- ─── RLS (I02 kryterium 1, NF08) ─────────────────────────────────────────────

ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY goals_isolation ON public.goals
    FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY entries_select_insert_delete ON public.entries
    FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- ─── Wyzwalacze na entries (I02 kryterium 2, F09, F10, F11; tolerancja ±1 doby względem UTC – S-3) ──

-- Wpisy są niezmienne: brak UPDATE (pominięcie nie może stać się wykonaniem ani odwrotnie).
CREATE FUNCTION public.entries_block_update() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    RAISE EXCEPTION 'entries are immutable' USING ERRCODE = 'check_violation';
END;
$$;

CREATE TRIGGER entries_block_update
    BEFORE UPDATE ON public.entries
    FOR EACH ROW EXECUTE FUNCTION public.entries_block_update();

-- done tylko za dobę „dziś” telefonu (CURRENT_DATE ± 1), missed tylko za doby zakończone (najpóźniej CURRENT_DATE).
CREATE FUNCTION public.entries_check_day() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF NEW.type = 'done' AND NEW.day NOT BETWEEN CURRENT_DATE - 1 AND CURRENT_DATE + 1 THEN
        RAISE EXCEPTION 'done entry outside today: %', NEW.day USING ERRCODE = 'check_violation';
    END IF;
    IF NEW.type = 'missed' AND NEW.day > CURRENT_DATE THEN
        RAISE EXCEPTION 'missed entry for unfinished day: %', NEW.day USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER entries_check_day
    BEFORE INSERT ON public.entries
    FOR EACH ROW EXECUTE FUNCTION public.entries_check_day();

-- Użytkownik może usunąć tylko dzisiejsze done (F10). Kaskada z goals / auth.users (usunięcie celu F08,
-- konta F04) uruchamia ten wyzwalacz z poziomu wyzwalacza FK, więc pg_trigger_depth() > 1 ją przepuszcza.
CREATE FUNCTION public.entries_check_delete() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF pg_trigger_depth() = 1 AND (OLD.type <> 'done' OR OLD.day < CURRENT_DATE - 1) THEN
        RAISE EXCEPTION 'only today''s done entry can be undone' USING ERRCODE = 'check_violation';
    END IF;
    RETURN OLD;
END;
$$;

CREATE TRIGGER entries_check_delete
    BEFORE DELETE ON public.entries
    FOR EACH ROW EXECUTE FUNCTION public.entries_check_delete();

-- ─── Odczyty agregujące (kontrakt I02-NF07: 100 celów / 10 000 wpisów ≤ 2 s, bez limitu 1000 wierszy) ──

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
    today_entry_id uuid
) LANGUAGE sql STABLE SECURITY INVOKER SET search_path = '' AS $$
    SELECT g.id, g.name, g.description, g.reminder_time, g.created_on,
           COUNT(*) FILTER (WHERE e.type = 'done') AS done_count,
           COUNT(*) FILTER (WHERE e.type = 'missed') AS missed_count,
           COALESCE(BOOL_OR(e.day = p_today AND e.type = 'done'), false) AS today_done,
           MAX(e.id::text) FILTER (WHERE e.day = p_today AND e.type = 'done')::uuid AS today_entry_id
    FROM public.goals g
    LEFT JOIN public.entries e ON e.goal_id = g.id
    WHERE g.user_id = auth.uid()
    GROUP BY g.id
    ORDER BY g.created_at;
$$;

-- Doby z co najmniej jednym wykonaniem do nasycenia S (F14). Jedna tablica zamiast zbioru wierszy,
-- więc po latach używania (> 1000 dób) PostgREST niczego nie obetnie.
CREATE FUNCTION public.get_daily_done_days()
RETURNS date[]
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = '' AS $$
    SELECT COALESCE(array_agg(DISTINCT e.day ORDER BY e.day), '{}')
    FROM public.entries e
    WHERE e.user_id = auth.uid() AND e.type = 'done';
$$;
