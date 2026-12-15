// Walidacja formularza celu (F05, F07, K-05) – te same limity co CHECK w bazie.

export type PolaCelu = { name: string; description: string; reminder: string };
export type BledyCelu = Partial<Record<keyof PolaCelu, true>>;

// char_length w Postgresie liczy znaki, a String.length jednostki UTF-16 (emoji = 2).
const dlugosc = (s: string) => [...s].length;

/** Puste pola opisu i godziny są poprawne. Godzina w formacie GG:MM. */
export function walidujCel({ name, description, reminder }: PolaCelu): BledyCelu {
  const bledy: BledyCelu = {};
  const n = dlugosc(name.trim());
  if (n < 1 || n > 50) bledy.name = true;
  if (dlugosc(description.trim()) > 300) bledy.description = true;
  if (reminder.trim() && !/^([01]\d|2[0-3]):[0-5]\d$/.test(reminder.trim())) bledy.reminder = true;
  return bledy;
}
