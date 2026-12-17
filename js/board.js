const FILES = 'ABCDEFGH';

export function indexToSquare(index) {
  const row = Math.floor(index / 8);
  const col = index % 8;
  return `${FILES[col]}${row + 1}`;
}

export function squareToIndex(square) {
  const match = /^([A-H])([1-8])$/.exec(square);
  if (!match) return -1;
  return (Number(match[2]) - 1) * 8 + FILES.indexOf(match[1]);
}

export function createBoard(container, { onSelect } = {}) {
  container.innerHTML = '';
  const buttons = [];

  // Baris DOM dibuat dari peringkat 8 ke 1 agar orientasinya seperti papan catur.
  for (let displayRow = 7; displayRow >= 0; displayRow -= 1) {
    for (let col = 0; col < 8; col += 1) {
      const index = displayRow * 8 + col;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `square ${(displayRow + col) % 2 === 1 ? 'light' : 'dark'}`;
      button.dataset.index = String(index);
      button.setAttribute('role', 'gridcell');
      button.setAttribute('aria-label', `Kotak ${indexToSquare(index)}`);
      button.title = `${indexToSquare(index)} — klik untuk memilih posisi awal`;
      button.addEventListener('click', () => onSelect?.(index));
      container.append(button);
      buttons[index] = button;
    }
  }
  return buttons;
}

export function renderBoard(buttons, { startIndex, path = [], currentStep = 0, mode = 'numbers', hasRoute = false } = {}) {
  const stepBySquare = new Map();
  if (hasRoute) path.forEach((square, step) => stepBySquare.set(square, step));

  buttons.forEach((button, index) => {
    button.classList.remove('start-square', 'current-square', 'visited-square');
    button.innerHTML = '';
    const step = stepBySquare.get(index);
    const visited = step !== undefined && (mode !== 'iteration' || step <= currentStep);
    const isCurrent = hasRoute && mode === 'iteration' && index === path[currentStep];

    if (index === startIndex) {
      button.classList.add('start-square');
      const marker = document.createElement('span');
      marker.className = 'start-marker';
      button.append(marker);
    }

    if (visited) {
      button.classList.add('visited-square');
      if (mode === 'numbers') {
        const number = document.createElement('span');
        number.className = 'step-number';
        number.textContent = String(step);
        button.append(number);
      }
    }

    if (isCurrent) {
      button.classList.add('current-square');
      const knight = document.createElement('span');
      knight.className = 'knight';
      knight.textContent = '♞';
      button.append(knight);
    } else if (!hasRoute && index === startIndex) {
      const knight = document.createElement('span');
      knight.className = 'knight';
      knight.textContent = '♞';
      button.append(knight);
    }

    button.setAttribute('aria-label', `${indexToSquare(index)}${step !== undefined ? `, langkah ${step}` : ''}${isCurrent ? ', posisi kuda sekarang' : ''}`);
  });
}
