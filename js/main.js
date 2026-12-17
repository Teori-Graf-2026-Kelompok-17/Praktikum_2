import { createBoard, indexToSquare, squareToIndex, renderBoard } from './board.js';
import { renderPath } from './visualization.js';

const elements = {
  startSelect: document.querySelector('#start-square'),
  tourButtons: [...document.querySelectorAll('[data-tour]')],
  tourDescription: document.querySelector('#tour-description'),
  solveButton: document.querySelector('#solve-button'),
  solveLabel: document.querySelector('#solve-label'),
  resetButton: document.querySelector('#reset-button'),
  message: document.querySelector('#solve-message'),
  board: document.querySelector('#chessboard'),
  pathOverlay: document.querySelector('#path-overlay'),
  boardHeading: document.querySelector('#board-heading'),
  tourBadge: document.querySelector('#tour-badge'),
  visitedCount: document.querySelector('#visited-count'),
  currentStep: document.querySelector('#current-step'),
  routeStatus: document.querySelector('#route-status'),
  resultSummary: document.querySelector('#result-summary'),
  modeButtons: [...document.querySelectorAll('[data-mode]')],
  modeDescription: document.querySelector('#mode-description'),
  modeFootnote: document.querySelector('#mode-footnote'),
  iterationControls: document.querySelector('#iteration-controls'),
  firstButton: document.querySelector('#first-button'),
  previousButton: document.querySelector('#previous-button'),
  playButton: document.querySelector('#play-button'),
  nextButton: document.querySelector('#next-button'),
  lastButton: document.querySelector('#last-button'),
  speedSelect: document.querySelector('#speed-select'),
  stepSlider: document.querySelector('#step-slider'),
  stepReadout: document.querySelector('#step-readout'),
  iterationDetail: document.querySelector('#iteration-detail'),
};

const state = {
  startIndex: squareToIndex('A1'),
  tourType: 'open',
  mode: 'numbers',
  result: null,
  currentStep: 0,
  worker: null,
  playbackTimer: null,
};

const boardButtons = createBoard(elements.board, { onSelect: selectStartSquare });

function populateStartOptions() {
  const fragment = document.createDocumentFragment();
  for (let index = 0; index < 64; index += 1) {
    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = indexToSquare(index);
    fragment.append(option);
  }
  elements.startSelect.append(fragment);
  elements.startSelect.value = String(state.startIndex);
}

function setMessage(message, type = '') {
  elements.message.className = `message${type ? ` ${type}` : ''}`;
  elements.message.innerHTML = message;
}

function stopPlayback() {
  if (state.playbackTimer !== null) {
    window.clearInterval(state.playbackTimer);
    state.playbackTimer = null;
  }
  elements.playButton.textContent = '▶';
  elements.playButton.setAttribute('aria-label', 'Putar animasi');
}

function stopWorker() {
  if (state.worker) {
    state.worker.terminate();
    state.worker = null;
  }
  elements.solveButton.disabled = false;
  elements.solveLabel.textContent = 'Cari rute';
}

function selectStartSquare(index) {
  if (!Number.isInteger(index) || index < 0 || index > 63) return;
  stopPlayback();
  stopWorker();
  state.startIndex = index;
  state.result = null;
  state.currentStep = 0;
  elements.startSelect.value = String(index);
  setMessage('Posisi awal diubah menjadi <b>' + indexToSquare(index) + '</b>. Tekan <b>Cari rute</b> untuk memulai.');
  render();
}

function setTourType(type) {
  if (type !== 'open' && type !== 'closed') return;
  stopPlayback();
  stopWorker();
  state.tourType = type;
  state.result = null;
  state.currentStep = 0;

  elements.tourButtons.forEach((button) => {
    const active = button.dataset.tour === type;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  elements.tourDescription.textContent = type === 'open'
    ? 'Kotak terakhir tidak harus bersebelahan dengan kotak awal.'
    : 'Kotak terakhir harus dapat bergerak satu langkah kuda kembali ke kotak awal.';
  if (state.mode === 'lines') {
    elements.modeFootnote.textContent = type === 'closed'
      ? 'Pada Closed Tour, garis terakhir juga menghubungkan kotak ke-63 kembali ke kotak awal.'
      : 'Pada Open Tour, garis berakhir di kotak ke-63 dan tidak kembali ke posisi awal.';
  }
  setMessage(type === 'open'
    ? 'Mode <b>Open Tour</b> dipilih. Kuda bebas mengakhiri perjalanan di kotak mana pun.'
    : 'Mode <b>Closed Tour</b> dipilih. Rute harus dapat kembali ke kotak awal.');
  render();
}

function setMode(mode) {
  if (!['numbers', 'iteration', 'lines'].includes(mode)) return;
  stopPlayback();
  state.mode = mode;
  elements.modeButtons.forEach((button) => {
    const active = button.dataset.mode === mode;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
  });

  const descriptions = {
    numbers: 'Setiap kotak menampilkan nomor urutan kunjungan. Titik awal menggunakan angka 0.',
    iteration: 'Telusuri perjalanan satu langkah demi satu langkah. Gunakan tombol navigasi, slider, atau putar animasi.',
    lines: 'Seluruh langkah dihubungkan oleh garis untuk memperlihatkan pola perjalanan kuda, seperti ilustrasi pada soal.',
  };
  const footnotes = {
    numbers: 'Angka 0 menandakan kotak awal, sedangkan angka 63 menandakan kotak terakhir yang dikunjungi.',
    iteration: 'Langkah 0 adalah posisi awal kuda. Langkah 63 adalah kotak terakhir yang dikunjungi.',
    lines: state.tourType === 'closed'
      ? 'Pada Closed Tour, garis terakhir juga menghubungkan kotak ke-63 kembali ke kotak awal.'
      : 'Pada Open Tour, garis berakhir di kotak ke-63 dan tidak kembali ke posisi awal.',
  };
  elements.modeDescription.textContent = descriptions[mode];
  elements.modeFootnote.textContent = footnotes[mode];
  elements.iterationControls.classList.toggle('hidden', mode !== 'iteration');
  render();
}

function runSolver() {
  stopPlayback();
  stopWorker();
  state.result = null;
  state.currentStep = 0;
  elements.solveButton.disabled = true;
  elements.solveLabel.textContent = 'Mencari rute…';
  setMessage('Algoritma sedang menelusuri kemungkinan langkah. Antarmuka tetap dapat digunakan selama pencarian.');
  elements.routeStatus.textContent = 'Mencari…';
  elements.tourBadge.textContent = state.tourType === 'open' ? 'OPEN TOUR' : 'CLOSED TOUR';
  render();

  try {
    state.worker = new Worker(new URL('./solver.worker.js', import.meta.url), { type: 'module' });
  } catch (error) {
    stopWorker();
    setMessage('Browser tidak dapat menjalankan Web Worker. Jalankan web melalui server lokal (misalnya Live Server).', 'error');
    return;
  }

  state.worker.addEventListener('message', (event) => {
    const payload = event.data;
    stopWorker();
    if (!payload.ok) {
      state.result = null;
      setMessage(payload.message || 'Rute tidak ditemukan. Silakan coba kembali.', 'error');
      elements.routeStatus.textContent = 'Tidak ditemukan';
      render();
      return;
    }

    state.result = payload.result;
    state.currentStep = 0;
    const attempts = payload.result.attempts;
    const nodes = payload.result.nodesVisited.toLocaleString('id-ID');
    setMessage(`Rute berhasil ditemukan dan lolos validasi. <b>${attempts}</b> percobaan · <b>${nodes}</b> node pencarian.`, 'success');
    elements.resultSummary.textContent = `${attempts} percobaan · ${nodes} node`;
    render();
  });

  state.worker.addEventListener('error', () => {
    stopWorker();
    state.result = null;
    setMessage('Terjadi kesalahan pada proses pencarian. Pastikan proyek dijalankan melalui server lokal.', 'error');
    elements.routeStatus.textContent = 'Error';
    render();
  });

  state.worker.postMessage({ startIndex: state.startIndex, closed: state.tourType === 'closed' });
}

function render() {
  const hasRoute = Boolean(state.result);
  const path = hasRoute ? state.result.path : [];
  const activeSquare = hasRoute ? path[state.currentStep] : state.startIndex;

  renderBoard(boardButtons, {
    startIndex: state.startIndex,
    path,
    currentStep: state.currentStep,
    mode: state.mode,
    hasRoute,
  });

  if (hasRoute && (state.mode === 'iteration' || state.mode === 'lines')) {
    renderPath(elements.pathOverlay, path, {
      closed: state.tourType === 'closed',
      mode: state.mode,
      currentStep: state.currentStep,
    });
  } else {
    elements.pathOverlay.innerHTML = '';
  }

  elements.boardHeading.textContent = hasRoute
    ? `${indexToSquare(state.startIndex)} → ${indexToSquare(path[63])}`
    : `Posisi awal: ${indexToSquare(state.startIndex)}`;
  elements.tourBadge.textContent = hasRoute
    ? (state.tourType === 'open' ? 'OPEN TOUR · VALID' : 'CLOSED TOUR · VALID')
    : (state.tourType === 'open' ? 'OPEN TOUR' : 'CLOSED TOUR');

  const visited = hasRoute
    ? (state.mode === 'iteration' ? state.currentStep + 1 : 64)
    : 0;
  elements.visitedCount.innerHTML = `${visited} <small>/ 64</small>`;
  elements.currentStep.textContent = hasRoute
    ? (state.mode === 'iteration' ? `${state.currentStep} / 63` : '63 / 63')
    : '—';
  elements.routeStatus.textContent = hasRoute ? 'Valid' : 'Menunggu';

  if (state.mode === 'iteration') {
    elements.stepSlider.value = String(state.currentStep);
    elements.stepReadout.textContent = `${state.currentStep} / 63`;
    elements.firstButton.disabled = !hasRoute || state.currentStep === 0;
    elements.previousButton.disabled = !hasRoute || state.currentStep === 0;
    elements.nextButton.disabled = !hasRoute || state.currentStep === 63;
    elements.lastButton.disabled = !hasRoute || state.currentStep === 63;
    elements.playButton.disabled = !hasRoute;

    if (hasRoute) {
      const coordinate = indexToSquare(activeSquare);
      elements.iterationDetail.textContent = state.currentStep === 0
        ? `Langkah 0 — kuda memulai perjalanan di ${coordinate}.`
        : `Langkah ${state.currentStep} — kuda bergerak ke ${coordinate} dari ${indexToSquare(path[state.currentStep - 1])}.`;
    } else {
      elements.iterationDetail.textContent = 'Hasil pencarian akan muncul di sini setelah rute ditemukan.';
    }
  }

  if (!hasRoute) {
    elements.resultSummary.textContent = 'Belum ada hasil';
  }
}

function setCurrentStep(step) {
  if (!state.result) return;
  state.currentStep = Math.max(0, Math.min(63, step));
  render();
  if (state.currentStep === 63) stopPlayback();
}

function togglePlayback() {
  if (!state.result) return;
  if (state.playbackTimer !== null) {
    stopPlayback();
    return;
  }
  if (state.currentStep >= 63) setCurrentStep(0);
  elements.playButton.textContent = 'Ⅱ';
  elements.playButton.setAttribute('aria-label', 'Jeda animasi');
  state.playbackTimer = window.setInterval(() => {
    if (state.currentStep >= 63) {
      stopPlayback();
      return;
    }
    setCurrentStep(state.currentStep + 1);
  }, Number(elements.speedSelect.value));
}

elements.startSelect.addEventListener('change', () => selectStartSquare(Number(elements.startSelect.value)));
elements.tourButtons.forEach((button) => button.addEventListener('click', () => setTourType(button.dataset.tour)));
elements.solveButton.addEventListener('click', runSolver);
elements.resetButton.addEventListener('click', () => {
  stopPlayback();
  stopWorker();
  state.result = null;
  state.currentStep = 0;
  setMessage('Papan telah direset. Pilih posisi awal, lalu tekan <b>Cari rute</b>.');
  render();
});
elements.modeButtons.forEach((button) => button.addEventListener('click', () => setMode(button.dataset.mode)));
elements.firstButton.addEventListener('click', () => setCurrentStep(0));
elements.previousButton.addEventListener('click', () => setCurrentStep(state.currentStep - 1));
elements.nextButton.addEventListener('click', () => setCurrentStep(state.currentStep + 1));
elements.lastButton.addEventListener('click', () => setCurrentStep(63));
elements.playButton.addEventListener('click', togglePlayback);
elements.stepSlider.addEventListener('input', () => setCurrentStep(Number(elements.stepSlider.value)));
elements.speedSelect.addEventListener('change', () => {
  if (state.playbackTimer !== null) {
    stopPlayback();
    togglePlayback();
  }
});

populateStartOptions();
setMode('numbers');
render();
