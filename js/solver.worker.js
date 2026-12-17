import { solveKnightTour, validateKnightTour } from './solver.js';

self.addEventListener('message', (event) => {
  const { startIndex, closed } = event.data;

  try {
    const result = solveKnightTour(startIndex, { closed });
    if (!result) {
      self.postMessage({ ok: false, message: 'Rute belum ditemukan dalam batas pencarian. Coba ulangi pencarian.' });
      return;
    }

    const valid = validateKnightTour(result.path, startIndex, closed);
    if (!valid) {
      self.postMessage({ ok: false, message: 'Pemeriksaan internal gagal: rute yang ditemukan tidak valid.' });
      return;
    }

    self.postMessage({ ok: true, result });
  } catch (error) {
    self.postMessage({ ok: false, message: error instanceof Error ? error.message : 'Terjadi kesalahan saat mencari rute.' });
  }
});
