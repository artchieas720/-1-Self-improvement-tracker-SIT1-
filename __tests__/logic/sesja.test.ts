// Ekran po utracie sesji: logowanie po wylogowaniu (F02 kryt. 4), powitanie po usunięciu konta (F04).
import { pokazLogowanie, sesjaPoZdarzeniu } from '@/logic/sesja';

describe('sesja po zdarzeniu', () => {
  it('start bez sieci z wygasłym tokenem nie wylogowuje (F02 kryt. 3)', () => {
    expect(sesjaPoZdarzeniu('zapisana', 'INITIAL_SESSION', null)).toBe('zapisana');
  });

  it('bez zapisanej sesji start pozostaje bez sesji', () => {
    expect(sesjaPoZdarzeniu(null, 'INITIAL_SESSION', null)).toBeNull();
  });

  it('wylogowanie i odrzucony token kończą sesję, a odświeżona zastępuje starą', () => {
    expect(sesjaPoZdarzeniu('zapisana', 'SIGNED_OUT', null)).toBeNull();
    expect(sesjaPoZdarzeniu('zapisana', 'TOKEN_REFRESHED', 'nowa')).toBe('nowa');
  });
});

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
