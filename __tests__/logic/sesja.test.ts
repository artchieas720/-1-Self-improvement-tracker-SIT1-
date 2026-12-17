// Ekran po utracie sesji: logowanie po wylogowaniu (F02 kryt. 4), powitanie po usunięciu konta (F04).
import { pokazLogowanie } from '@/logic/sesja';

describe('ekran bez sesji', () => {
  it('wylogowanie prowadzi na logowanie', () => {
    expect(pokazLogowanie(false, 'SIGNED_OUT', false, false)).toBe(true);
  });

  it('usunięcie konta prowadzi na ekran powitalny, także po wcześniejszym wylogowaniu', () => {
    expect(pokazLogowanie(false, 'SIGNED_OUT', false, true)).toBe(false);
    expect(pokazLogowanie(true, 'SIGNED_OUT', false, true)).toBe(false);
  });

  it('pierwsze uruchomienie bez konta: ekran powitalny', () => {
    expect(pokazLogowanie(false, 'INITIAL_SESSION', false, false)).toBe(false);
  });

  it('zalogowanie zdejmuje znacznik, inne zdarzenia bez sesji go zostawiają', () => {
    expect(pokazLogowanie(true, 'SIGNED_IN', true, false)).toBe(false);
    expect(pokazLogowanie(true, 'INITIAL_SESSION', false, false)).toBe(true);
  });
});
