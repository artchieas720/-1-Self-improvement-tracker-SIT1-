// Testy doby (R10, R13) liczą w strefie Europe/Warsaw niezależnie od maszyny (CI działa w UTC).
// Musi być tutaj: process.env w samym teście to kopia i zmiana TZ nie dociera do Date.
module.exports = () => {
  process.env.TZ = 'Europe/Warsaw';
};
