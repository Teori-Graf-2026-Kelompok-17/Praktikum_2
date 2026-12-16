const SVG_NS = 'http://www.w3.org/2000/svg';
const CELL_SIZE = 100;

function toPoint(index) {
  const row = Math.floor(index / 8);
  const col = index % 8;
  return { x: col * CELL_SIZE + CELL_SIZE / 2, y: (7 - row) * CELL_SIZE + CELL_SIZE / 2 };
}

function makeSvgElement(tag, attributes = {}) {
  const element = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  return element;
}

export function renderPath(svg, path, { closed = false, mode = 'lines', currentStep = 0 } = {}) {
  svg.innerHTML = '';
  if (!Array.isArray(path) || path.length === 0) return;

  const visiblePath = mode === 'iteration' ? path.slice(0, currentStep + 1) : path;
  const points = visiblePath.map(toPoint);
  if (mode === 'lines' && closed && path.length === 64) points.push(toPoint(path[0]));

  if (points.length > 1) {
    const polyline = makeSvgElement('polyline', {
      points: points.map(({ x, y }) => `${x},${y}`).join(' '),
      fill: 'none',
      stroke: mode === 'iteration' ? '#53c89f' : '#24354a',
      'stroke-width': mode === 'iteration' ? 7 : 5,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      opacity: mode === 'iteration' ? 0.82 : 0.9,
    });
    svg.append(polyline);
  }

  const start = toPoint(path[0]);
  const end = toPoint(path[path.length - 1]);
  svg.append(makeSvgElement('circle', { cx: start.x, cy: start.y, r: 12, fill: '#efbd6e', stroke: '#fff0cf', 'stroke-width': 3 }));

  if (mode === 'lines') {
    svg.append(makeSvgElement('circle', { cx: end.x, cy: end.y, r: 9, fill: '#65c9a5', stroke: '#173a32', 'stroke-width': 3 }));
  } else if (mode === 'iteration') {
    const current = toPoint(path[currentStep]);
    svg.append(makeSvgElement('circle', { cx: current.x, cy: current.y, r: 15, fill: 'none', stroke: '#65d6ae', 'stroke-width': 5 }));
  }

  if (mode === 'lines' && closed) {
    const label = makeSvgElement('text', { x: start.x + 15, y: start.y - 15, fill: '#192b40', 'font-size': 19, 'font-weight': 700, 'paint-order': 'stroke', stroke: '#f4dfbd', 'stroke-width': 4 });
    label.textContent = '0 / 63';
    svg.append(label);
  }
}
