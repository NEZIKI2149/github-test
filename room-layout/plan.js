import { bounds, doorGeometry } from './geometry.js';

const NS = 'http://www.w3.org/2000/svg';
const ink = '#314b42';
const accent = '#097a59';
const paper = '#fbf8ed';
const labelFont = '"Hiragino Kaku Gothic ProN", "Yu Gothic", Meiryo, sans-serif';
const dimensionFont = 'ui-monospace, "SFMono-Regular", Consolas, monospace';
const sides = ['top', 'right', 'bottom', 'left'];
const number = value => Number(value.toFixed(1)).toLocaleString('ja-JP');
let planCount = 0;

function add(parent, tag, attributes = {}, content) {
  const child = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attributes)) child.setAttribute(key, value);
  if (content != null) child.textContent = content;
  parent.appendChild(child);
  return child;
}

function box(parent, x, y, width, height, attributes = {}) {
  return add(parent, 'rect', { x, y, width, height, ...attributes });
}

function line(parent, x1, y1, x2, y2, attributes = {}) {
  return add(parent, 'line', { x1, y1, x2, y2, ...attributes });
}

function path(parent, d, attributes = {}) {
  return add(parent, 'path', { d, ...attributes });
}

function circle(parent, cx, cy, r, attributes = {}) {
  return add(parent, 'circle', { cx, cy, r, ...attributes });
}

function definitions(parent, prefix, floorColor) {
  const defs = add(parent, 'defs');
  const flooring = add(defs, 'pattern', {
    id: prefix + 'floor', width: 154, height: 45, patternUnits: 'userSpaceOnUse'
  });
  box(flooring, 0, 0, 154, 45, { fill: floorColor });
  box(flooring, 0, 15, 154, 15, { fill: '#fffaf0', opacity: .3 });
  path(flooring, 'M0 .25 H154 M0 15 H154 M0 30 H154 M28 0 V15 M112 15 V30 M67 30 V45',
    { fill: 'none', stroke: '#cbbc9b', 'stroke-width': .55, opacity: .65 });
  const concrete = add(defs, 'pattern', {
    id: prefix + 'column', width: 5, height: 5, patternUnits: 'userSpaceOnUse'
  });
  box(concrete, 0, 0, 5, 5, { fill: '#c3cac0' });
  path(concrete, 'M-1 1 L1 -1 M0 5 L5 0 M4 6 L6 4', {
    stroke: '#89958b', 'stroke-width': .7, fill: 'none'
  });
  return defs;
}

function drawBed(g, w, h) {
  const m = Math.min(w, h);
  box(g, 0, 0, w, h, { rx: m * .038, fill: '#c1a483' });
  box(g, w * .027, h * .033, w * .946, h * .947, { rx: m * .046, fill: '#fff9ea' });
  const count = w / h > .62 ? 2 : 1;
  const pillowW = (w * .79 - (count - 1) * w * .055) / count;
  for (let i = 0; i < count; i++) {
    const x = w * .105 + i * (pillowW + w * .055);
    box(g, x, h * .072, pillowW, h * .155, { rx: m * .05, fill: '#f4ead7', stroke: '#a69980' });
    path(g, 'M' + (x + pillowW * .12) + ' ' + h * .096 + ' q' + (-pillowW * .05) + ' ' + h * .025 +
      ' ' + (-pillowW * .025) + ' ' + h * .052, { fill: 'none', stroke: '#cebea4' });
  }
  box(g, w * .032, h * .276, w * .936, h * .69, { rx: m * .036, fill: '#c4d3cc', stroke: '#869e90' });
  box(g, w * .035, h * .269, w * .93, h * .073, { rx: m * .016, fill: '#e4eae0', stroke: '#92a799' });
  for (const fraction of [.69, .712, .78]) {
    line(g, w * .045, h * fraction, w * .955, h * fraction, {
      stroke: fraction === .712 ? '#b3c2b6' : '#a0b5a7', 'stroke-width': fraction === .712 ? 2.1 : .65
    });
  }
}

function drawSofa(g, w, h) {
  const m = Math.min(w, h);
  box(g, 0, 0, w, h, { rx: m * .1, fill: '#9ead94' });
  box(g, w * .075, h * .045, w * .85, h * .22, { rx: m * .06, fill: '#aebd9f' });
  const count = w / h >= 2.55 ? 3 : w / h >= 1.1 ? 2 : 1;
  const seat = w * .80 / count;
  for (let i = 0; i < count; i++) {
    const x = w * .10 + i * seat;
    box(g, x + seat * .015, h * .275, seat * .97, h * .65, { rx: m * .065, fill: '#c6d1b9' });
    line(g, x + seat * .095, h * .85, x + seat * .905, h * .85, { stroke: '#a9b69c', 'stroke-width': .7 });
  }
  for (const x of [w * .015, w * .902]) {
    box(g, x, h * .15, w * .083, h * .76, { rx: m * .04, fill: '#b0bea3' });
  }
}

function drawDesk(g, w, h) {
  const m = Math.min(w, h);
  box(g, 0, 0, w, h, { rx: m * .035, fill: '#d9bb91' });
  line(g, w * .025, h * .91, w * .975, h * .91, { stroke: '#ad8e6a', 'stroke-width': .8 });
  box(g, w * .29, h * .17, w * .38, h * .075, { rx: m * .012, fill: '#79877e' });
  box(g, w * .465, h * .25, w * .04, h * .11, { fill: '#929e92', stroke: 'none' });
  box(g, w * .408, h * .34, w * .153, h * .045, { rx: m * .015, fill: '#9da699' });
  box(g, w * .33, h * .46, w * .30, h * .125, { rx: m * .02, fill: '#e2e6dc', stroke: '#7d8981' });
  for (const y of [.50, .54]) line(g, w * .35, h * y, w * .61, h * y, { stroke: '#a4aea2', 'stroke-width': .7 });
  box(g, w * .665, h * .45, w * .048, h * .105, { rx: m * .028, fill: '#e2e6dc', stroke: '#7d8981' });
  const book = add(g, 'g', { transform: 'rotate(10 ' + w * .836 + ' ' + h * .34 + ')' });
  box(book, w * .79, h * .19, w * .095, h * .255, { rx: .7, fill: '#efe4c9', stroke: '#9f886b' });
  line(book, w * .81, h * .2, w * .81, h * .43, { stroke: '#bba782', 'stroke-width': .7 });
}

function drawShelf(g, w, h) {
  box(g, 0, 0, w, h, { rx: .8, fill: '#c8ab84' });
  box(g, w * .035, h * .085, w * .93, h * .8, { fill: '#e6d2ad', stroke: '#9d8465', 'stroke-width': .75 });
  const colors = ['#859a83', '#ebe1c9', '#c9a98e', '#a8b5a2', '#d4c6a7'];
  const heights = [.58, .43, .65, .51, .62, .47, .57, .52, .65];
  heights.forEach((height, i) => {
    const x = w * (.075 + i * .091);
    box(g, x, h * (.83 - height), w * .067, h * height, {
      fill: colors[i % colors.length], stroke: '#867f6b', 'stroke-width': .7
    });
  });
}

function drawFurnitureBody(g, item) {
  const w = item.width, h = item.depth, m = Math.min(w, h);
  if (item.kind === 'bed') return drawBed(g, w, h);
  if (item.kind === 'sofa') return drawSofa(g, w, h);
  if (item.kind === 'desk') return drawDesk(g, w, h);
  if (item.kind === 'shelf') return drawShelf(g, w, h);
  if (item.kind === 'chair') {
    box(g, 0, 0, w, h, { rx: m * .13, fill: '#acb9a0' });
    box(g, w * .06, h * .19, w * .88, h * .74, { rx: m * .13, fill: '#cbd4bf' });
    line(g, w * .10, h * .14, w * .90, h * .14, { stroke: '#84967e' });
    return;
  }
  box(g, 0, 0, w, h, { rx: m * (item.kind === 'table' ? .095 : .035), fill: '#dcc6a0' });
  box(g, w * .035, h * .055, w * .93, h * .89, {
    rx: m * .055, fill: 'none', stroke: '#b59d77', 'stroke-width': .72
  });
}

function bodyTransform(item, b) {
  const { x, y, width: w, depth: h } = b;
  switch (item.rotation) {
    case 90: return 'translate(' + (x + w) + ' ' + y + ') rotate(90)';
    case 180: return 'translate(' + (x + w) + ' ' + (y + h) + ') rotate(180)';
    case 270: return 'translate(' + x + ' ' + (y + h) + ') rotate(270)';
    default: return 'translate(' + x + ' ' + y + ')';
  }
}

function edgeCoords(rect, side) {
  const { x, y, width: w, depth: h } = rect;
  switch (side) {
    case 'top': return [x, y, x + w, y];
    case 'right': return [x + w, y, x + w, y + h];
    case 'bottom': return [x, y + h, x + w, y + h];
    default: return [x, y, x, y + h];
  }
}

function nearestSide(rect, point) {
  let shortest = Infinity, closest = 'top';
  for (const side of sides) {
    const [x1, y1, x2, y2] = edgeCoords(rect, side);
    const x = Math.max(x1, Math.min(point.x, x2));
    const y = Math.max(y1, Math.min(point.y, y2));
    const distance = Math.hypot(x - point.x, y - point.y);
    if (distance < shortest) { shortest = distance; closest = side; }
  }
  return closest;
}

function makeFrame(plan, pixelWidth, pixelHeight) {
  const { width, depth } = plan.room;
  const rects = [...plan.pillars, ...plan.items.filter(i => i.placed)].map(bounds);
  let minX = 0, minY = 0, maxX = width, maxY = depth;
  for (const r of rects) {
    minX = Math.min(minX, r.x); minY = Math.min(minY, r.y);
    maxX = Math.max(maxX, r.x + r.width); maxY = Math.max(maxY, r.y + r.depth);
  }
  for (const door of plan.doors) {
    const { open } = doorGeometry(door, plan.room);
    minX = Math.min(minX, open.x); minY = Math.min(minY, open.y);
    maxX = Math.max(maxX, open.x); maxY = Math.max(maxY, open.y);
  }
  const pad = Math.max((maxX - minX) * .055, (maxY - minY) * .055, 2);
  const dim = Math.max(pad, Math.max(width, depth) * .065);
  const x = Math.min(-dim * 1.6, minX - pad);
  const y = Math.min(-dim * 1.5, minY - pad);
  const w = maxX + pad - x, h = maxY + pad - y;
  const ratio = pixelWidth / pixelHeight;
  const fittedW = Math.max(w, h * ratio), fittedH = fittedW / ratio;
  return { x: x + (w - fittedW) / 2, y: y + (h - fittedH) / 2, w: fittedW, h: fittedH, dim };
}

function dimension(parent, vertical, length, offset, px) {
  const g = add(parent, 'g', { 'pointer-events': 'none',
    transform: vertical ? 'translate(' + -offset + ' ' + length + ') rotate(-90)' : 'translate(0 ' + -offset + ')' });
  const tick = Math.min(offset * .19, 3.5 * px);
  const rules = add(g, 'g', { stroke: '#778278', 'stroke-width': .9 * px, fill: 'none' });
  line(rules, 0, 0, length, 0);
  for (const pos of [0, length]) {
    line(rules, pos, -tick, pos, tick);
    line(rules, pos, tick * 1.9, pos, offset * .78,
      { opacity: .5, 'stroke-width': .65 * px });
  }
  const size = Math.min(12 * px, offset * .55);
  add(g, 'text', { x: length / 2, y: -3.7 * px, 'text-anchor': 'middle',
    fill: '#52635b', 'font-family': dimensionFont, 'font-weight': 600, 'font-size': size },
    number(length) + ' cm');
}

function drawDoor(parent, door, room, px, wall, selected, warned) {
  const { hinge, closed, open, sweep } = doorGeometry(door, room);
  const r = door.width, color = warned ? '#ac6539' : selected ? accent : '#728a77';
  const g = add(parent, 'g', { 'data-plan-id': door.id, cursor: 'pointer' });
  add(g, 'title', {}, door.name || 'ドア');
  const horizontal = door.wall === 'top' || door.wall === 'bottom';
  const wallOffset = (door.wall === 'top' || door.wall === 'left' ? -1 : 1) * wall / 2;
  const offsetX = horizontal ? 0 : wallOffset, offsetY = horizontal ? wallOffset : 0;
  line(g, hinge.x + offsetX, hinge.y + offsetY, closed.x + offsetX, closed.y + offsetY,
    { stroke: '#f4eddc', 'stroke-width': wall + px * .65, 'stroke-linecap': 'butt' });
  const arc = 'M' + closed.x + ' ' + closed.y + ' A' + r + ' ' + r + ' 0 0 ' + sweep + ' ' + open.x + ' ' + open.y;
  path(g, arc + ' L' + hinge.x + ' ' + hinge.y + ' Z', {
    fill: color, 'fill-opacity': selected || warned ? .13 : .065
  });
  path(g, arc, { fill: 'none', stroke: color, 'stroke-width': 1.05 * px, 'stroke-dasharray': (3.5 * px) + ' ' + (2 * px) });
  line(g, hinge.x, hinge.y, open.x, open.y, { stroke: color, 'stroke-width': 2.6 * px });
  circle(g, hinge.x, hinge.y, 2.3 * px, { fill: color });
  line(g, hinge.x, hinge.y, open.x, open.y, { stroke: 'transparent', 'stroke-width': 12 * px });
}

function drawObject(parent, item, isPillar, selected, warned, px, prefix) {
  const b = bounds(item);
  const g = add(parent, 'g', { 'data-plan-id': item.id, cursor: 'grab' });
  add(g, 'title', {}, item.name + '　' + number(b.width) + ' × ' + number(b.depth) + ' cm');
  if (isPillar) {
    box(g, b.x, b.y, b.width, b.depth, { fill: 'url(#' + prefix + 'column)', stroke: ink, 'stroke-width': 1.6 * px });
  } else {
    const body = add(g, 'g', { transform: bodyTransform(item, b), stroke: '#656d5d', 'stroke-width': Math.min(1.15 * px, item.width * .027, item.depth * .027),
      'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
    drawFurnitureBody(body, item);
  }
  const fontSize = Math.min(12 * px, b.depth * .21, b.width * .28);
  const chars = Array.from(item.name);
  const maxChars = Math.floor((b.width - 8 * px) / fontSize);
  if (fontSize > 6 * px && maxChars > 0) {
    const label = chars.length > maxChars ? chars.slice(0, Math.max(1, maxChars - 1)).join('') + (maxChars > 1 ? '…' : '') : item.name;
    const labelY = b.y + b.depth * (item.kind === 'desk' && item.rotation === 0 ? .77 : .55);
    add(g, 'text', { x: b.x + b.width / 2, y: labelY, 'dominant-baseline': 'middle', 'text-anchor': 'middle', fill: '#34483c',
      'font-family': labelFont, 'font-size': fontSize, 'font-weight': 600, 'pointer-events': 'none',
      'paint-order': 'stroke fill', stroke: paper, 'stroke-opacity': .78, 'stroke-linejoin': 'round', 'stroke-width': 2.7 * px }, label);
  }
  if (selected || warned) {
    box(g, b.x, b.y, b.width, b.depth, { fill: 'none', stroke: warned ? '#b65832' : accent,
      'stroke-width': (selected ? 2.1 : 1.6) * px,
      'stroke-dasharray': warned && !selected ? (5 * px) + ' ' + (2 * px) : 'none', 'pointer-events': 'none' });
  }
  if (selected) {
    for (const x of [b.x, b.x + b.width]) for (const y of [b.y, b.y + b.depth]) {
      box(g, x - 2.35 * px, y - 2.35 * px, 4.7 * px, 4.7 * px,
        { fill: '#fffdf6', stroke: accent, 'stroke-width': 1.3 * px, 'pointer-events': 'none' });
    }
  }
}

function drawMeasurement(parent, measurement, px) {
  const { x1, y1, x2, y2, distance } = measurement;
  const g = add(parent, 'g', { 'pointer-events': 'none' });
  line(g, x1, y1, x2, y2, { stroke: accent, 'stroke-width': 1.6 * px });
  for (const [x, y] of [[x1, y1], [x2, y2]]) circle(g, x, y, 2.5 * px, { fill: accent });
  const x = (x1 + x2) / 2, y = (y1 + y2) / 2 - 10 * px;
  const text = number(distance) + ' cm', w = (text.length * 7.1 + 12) * px;
  box(g, x - w / 2, y - 9 * px, w, 18 * px, { fill: '#166749', rx: 5 * px });
  add(g, 'text', { x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: 'white',
    'font-size': 11.5 * px, 'font-family': dimensionFont, 'font-weight': 600 }, text);
}

export function createPlan(svg, callbacks) {
  const prefix = 'roomplan-' + ++planCount + '-';
  let plan, ui, frame, pan = { x: 0, y: 0 }, drag = null, px = 1;
  let rectangles = new Map();
  svg.setAttribute('role', 'group');
  svg.setAttribute('aria-label', '部屋の平面図');
  svg.style.touchAction = 'none';
  svg.style.userSelect = 'none';
  svg.style.webkitUserSelect = 'none';

  function paint() {
    if (!plan) return;
    const size = svg.getBoundingClientRect();
    if (!size.width || !size.height) return;
    if (!drag?.frozen) frame = makeFrame(plan, size.width, size.height);
    const zoom = Math.max(1, ui.zoom || 1);
    if (zoom === 1) pan = { x: 0, y: 0 };
    const viewW = frame.w / zoom, viewH = frame.h / zoom;
    const maxPanX = (frame.w - viewW) / 2, maxPanY = (frame.h - viewH) / 2;
    pan.x = Math.max(-maxPanX, Math.min(maxPanX, pan.x));
    pan.y = Math.max(-maxPanY, Math.min(maxPanY, pan.y));
    svg.setAttribute('viewBox', [frame.x + maxPanX + pan.x, frame.y + maxPanY + pan.y, viewW, viewH].join(' '));
    svg.style.cursor = ui.mode === 'measure' ? 'crosshair' : zoom > 1 ? 'grab' : 'default';
    px = viewW / size.width;
    const layer = document.createDocumentFragment();
    definitions(layer, prefix, '#f2ead9');
    const { room } = plan;
    const outer = { x: 0, y: 0, width: room.width, depth: room.depth };
    rectangles = new Map([['room', outer]]);
    const wall = Math.min(Math.max(4.6 * px, Math.min(room.width, room.depth) * .013), 9 * px);
    box(layer, -wall, -wall, room.width + 2 * wall, room.depth + 2 * wall, { fill: ink, 'data-plan-id': 'room' });
    const interior = box(layer, 0, 0, room.width, room.depth, { fill: 'url(#' + prefix + 'floor)', 'data-plan-id': 'room' });
    add(interior, 'title', {}, room.name);
    const warned = new Set((ui.warnings || []).flatMap(w => w.ids));
    for (const door of plan.doors) drawDoor(layer, door, room, px, wall, ui.selected === door.id, warned.has(door.id));
    const objects = [...plan.pillars.map(item => ({ item, pillar: true })),
      ...plan.items.filter(item => item.placed).map(item => ({ item, pillar: false }))];
    objects.sort((a, b) => Number(a.item.id === ui.selected) - Number(b.item.id === ui.selected));
    for (const { item, pillar } of objects) {
      rectangles.set(item.id, bounds(item));
      drawObject(layer, item, pillar, ui.selected === item.id, warned.has(item.id), px, prefix);
    }
    dimension(layer, false, room.width, frame.dim, px);
    dimension(layer, true, room.depth, frame.dim, px);
    if (ui.mode === 'measure') {
      for (const selected of ui.measureEdges || []) {
        const r = rectangles.get(selected.id);
        if (r) line(layer, ...edgeCoords(r, selected.side),
          { stroke: accent, 'stroke-width': 3.4 * px, 'stroke-linecap': 'round', 'pointer-events': 'none' });
      }
      if (ui.measurement) drawMeasurement(layer, ui.measurement, px);
      for (const element of layer.querySelectorAll('[data-plan-id]')) element.setAttribute('cursor', 'crosshair');
    }
    svg.replaceChildren(layer);
  }

  function pointerPoint(event) {
    const point = svg.createSVGPoint();
    point.x = event.clientX; point.y = event.clientY;
    return point.matrixTransform(svg.getScreenCTM().inverse());
  }

  svg.addEventListener('pointerdown', event => {
    if (!plan || !frame || drag || event.button !== 0) return;
    const id = event.target.closest('[data-plan-id]')?.getAttribute('data-plan-id');
    const start = pointerPoint(event);
    const rect = rectangles.get(id);
    const measure = ui.mode === 'measure';
    const itemDrag = !measure && id && id !== 'room' && rect;
    drag = { pointer: event.pointerId, id, rect, start, sx: event.clientX, sy: event.clientY,
      type: itemDrag ? 'item' : ui.zoom > 1 ? 'pan' : 'tap', measure, pan: { ...pan }, scale: px, active: false, frozen: true };
    svg.setPointerCapture(event.pointerId);
    if (itemDrag) callbacks.select(id);
    event.preventDefault();
  });

  svg.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.pointer) return;
    const dx = event.clientX - drag.sx, dy = event.clientY - drag.sy;
    if (!drag.active && Math.hypot(dx, dy) < (event.pointerType === 'touch' ? 5 : 2.5)) return;
    drag.active = true;
    if (drag.type === 'item') {
      callbacks.move(drag.id, drag.rect.x + Math.round(dx * drag.scale), drag.rect.y + Math.round(dy * drag.scale), false);
    } else if (drag.type === 'pan') {
      pan = { x: drag.pan.x - dx * drag.scale, y: drag.pan.y - dy * drag.scale };
      paint();
    }
  });

  function finish(event, cancelled) {
    if (!drag || event.pointerId !== drag.pointer) return;
    const action = drag;
    drag = null;
    if (svg.hasPointerCapture(event.pointerId)) svg.releasePointerCapture(event.pointerId);
    if (action.type === 'item' && action.active) {
      const dx = cancelled ? 0 : (event.clientX - action.sx) * action.scale;
      const dy = cancelled ? 0 : (event.clientY - action.sy) * action.scale;
      callbacks.move(action.id, action.rect.x + Math.round(dx), action.rect.y + Math.round(dy), true);
    } else if (!cancelled && !action.active) {
      if (action.measure && action.rect) {
        callbacks.edge({ id: action.id, side: nearestSide(action.rect, action.start) });
      } else if (!action.measure && action.type !== 'item') {
        callbacks.select(action.id && action.id !== 'room' ? action.id : null);
      }
    }
    paint();
  }

  svg.addEventListener('pointerup', event => finish(event, false));
  svg.addEventListener('pointercancel', event => finish(event, true));
  svg.addEventListener('lostpointercapture', event => finish(event, true));
  const observer = new ResizeObserver(() => paint());
  observer.observe(svg);
  return {
    render(nextPlan, nextUi) {
      plan = nextPlan;
      ui = nextUi;
      paint();
    }
  };
}
