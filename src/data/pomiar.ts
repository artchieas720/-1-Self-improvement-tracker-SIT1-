// NF07 (C6, docs/TEST_WYDAJNOSCI.md): czas odczytu z serwera w konsoli, tylko w trybie deweloperskim.

/** Wypisuje np. „[NF07] postęp: 0,84 s”. W wydaniu (APK) nic nie loguje. */
export async function zmierz<T>(nazwa: string, odczyt: () => Promise<T>): Promise<T> {
  if (!__DEV__) return odczyt();
  const start = performance.now();
  try {
    return await odczyt();
  } finally {
    const s = ((performance.now() - start) / 1000).toFixed(2).replace('.', ',');
    console.log(`[NF07] ${nazwa}: ${s} s`);
  }
}
