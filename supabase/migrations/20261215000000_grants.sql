-- Uprawnienia do tabel dla zalogowanych (I02): projekt Supabase nie nadaje ich sam, bez nich API zwraca 42501.
-- Które wiersze widać, dalej rozstrzyga RLS. Rola anon nie dostaje nic; entries bez UPDATE, bo wpisy są niezmienne.
GRANT SELECT, INSERT, UPDATE, DELETE ON public.goals TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.entries TO authenticated;
