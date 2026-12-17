import assert from 'node:assert/strict';
import { solveKnightTour, validateKnightTour } from '../js/solver.js';

const testCases = [
  { name: 'Open Tour dari sudut A1', start: 0, closed: false },
  { name: 'Open Tour dari tengah D4', start: 27, closed: false },
  { name: 'Closed Tour dari sudut H8', start: 63, closed: true },
  { name: 'Closed Tour dari E4', start: 28, closed: true },
];

for (const testCase of testCases) {
  const result = solveKnightTour(testCase.start, { closed: testCase.closed });
  assert.ok(result, `${testCase.name}: solver seharusnya menemukan rute`);
  assert.equal(result.path.length, 64, `${testCase.name}: rute harus memiliki 64 kotak`);
  assert.equal(new Set(result.path).size, 64, `${testCase.name}: tidak boleh ada kotak berulang`);
  assert.equal(result.path[0], testCase.start, `${testCase.name}: rute harus dimulai dari kotak input`);
  assert.equal(validateKnightTour(result.path, testCase.start, testCase.closed), true, `${testCase.name}: rute harus valid`);
  console.log(`✓ ${testCase.name} (${result.attempts} percobaan, ${result.nodesVisited.toLocaleString('id-ID')} node)`);
}

console.log(`\nSemua ${testCases.length} pengujian berhasil.`);
