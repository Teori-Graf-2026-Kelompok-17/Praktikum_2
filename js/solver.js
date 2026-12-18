/**
 * Knight's Tour solver.
 * Algoritma: Backtracking dengan urutan kandidat berdasarkan heuristik Warnsdorff.
 * Board menggunakan indeks 0..63 (0 = A1, 63 = H8).
 */

const BOARD_SIZE = 8;
const BOARD_CELLS = BOARD_SIZE * BOARD_SIZE;
const KNIGHT_OFFSETS = [
  [1, 2], [2, 1], [2, -1], [1, -2],
  [-1, -2], [-2, -1], [-2, 1], [-1, 2],
];

/** Membuat daftar tetangga legal untuk setiap kotak. */
function buildAdjacencyList() {
  return Array.from({ length: BOARD_CELLS }, (_, index) => {
    const row = Math.floor(index / BOARD_SIZE);
    const col = index % BOARD_SIZE;

    return KNIGHT_OFFSETS
      .map(([dc, dr]) => ({ col: col + dc, row: row + dr }))
      .filter(({ col: nextCol, row: nextRow }) =>
        nextCol >= 0 && nextCol < BOARD_SIZE && nextRow >= 0 && nextRow < BOARD_SIZE
      )
      .map(({ col: nextCol, row: nextRow }) => nextRow * BOARD_SIZE + nextCol);
  });
}

const ADJACENCY = buildAdjacencyList();

/** PRNG kecil agar pemecahan dapat direproduksi dan tie-break tidak selalu sama. */
function createRandom(seed) {
  let state = seed >>> 0;
  return function random() {
    state += 0x6D2B79F5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Menghitung banyaknya langkah lanjutan yang masih tersedia dari sebuah kotak. */
function countAvailableMoves(square, visited) {
  let count = 0;
  for (const next of ADJACENCY[square]) {
    if (!visited[next]) count += 1;
  }
  return count;
}

/**
 * Mencari rute Hamiltonian pada graf gerak kuda.
 * @param {number} startIndex indeks kotak awal, 0 sampai 63.
 * @param {{ closed?: boolean, maxAttempts?: number, maxNodesPerAttempt?: number }} options
 * @returns {{ path: number[], nodesVisited: number, attempts: number, closed: boolean } | null}
 */
export function solveKnightTour(startIndex, options = {}) {
  const {
    closed = false,
    maxAttempts = 24,
    maxNodesPerAttempt = 2_000_000,
  } = options;

  if (!Number.isInteger(startIndex) || startIndex < 0 || startIndex >= BOARD_CELLS) {
    throw new RangeError('Posisi awal harus berupa indeks 0 sampai 63.');
  }

  let totalNodes = 0;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const random = createRandom(
      ((startIndex + 1) * 0x9E3779B1) ^ ((attempt + 1) * 0x85EBCA77) ^ (closed ? 0xC2B2AE3D : 0x27D4EB2F)
    );
    const visited = new Array(BOARD_CELLS).fill(false);
    const path = [startIndex];
    let nodesThisAttempt = 0;
    visited[startIndex] = true;

    function search(current) {
      nodesThisAttempt += 1;
      if (nodesThisAttempt > maxNodesPerAttempt) return false;

      if (path.length === BOARD_CELLS) {
        return !closed || ADJACENCY[current].includes(startIndex);
      }

      // Warnsdorff: dahulukan kotak yang mempunyai pilihan lanjutan paling sedikit.
      const candidates = ADJACENCY[current]
        .filter((next) => !visited[next])
        .map((next) => ({
          square: next,
          onward: countAvailableMoves(next, visited),
          tieBreaker: random(),
        }))
        .sort((a, b) => a.onward - b.onward || a.tieBreaker - b.tieBreaker);

      for (const candidate of candidates) {
        const next = candidate.square;
        visited[next] = true;
        path.push(next);

        // Pada langkah terakhir Closed Tour wajib dapat kembali ke kotak awal.
        const closesAtEnd = !closed || path.length !== BOARD_CELLS || ADJACENCY[next].includes(startIndex);
        if (closesAtEnd && search(next)) return true;

        path.pop();
        visited[next] = false;
      }
      return false;
    }

    const found = search(startIndex);
    totalNodes += nodesThisAttempt;

    if (found) {
      return {
        path: [...path],
        nodesVisited: totalNodes,
        attempts: attempt + 1,
        closed,
      };
    }
  }

  return null;
}

/** Memeriksa apakah setiap pasangan kotak berurutan merupakan gerak kuda yang sah. */
export function validateKnightTour(path, startIndex, closed = false) {
  if (!Array.isArray(path) || path.length !== BOARD_CELLS) return false;
  if (path[0] !== startIndex || new Set(path).size !== BOARD_CELLS) return false;

  for (let i = 1; i < path.length; i += 1) {
    if (!ADJACENCY[path[i - 1]].includes(path[i])) return false;
  }

  return !closed || ADJACENCY[path[path.length - 1]].includes(startIndex);
}

export { ADJACENCY, BOARD_CELLS };
