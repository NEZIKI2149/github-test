const EPSILON = 1e-8;

export function bounds(object) {
  const sideways = object.rotation === 90 || object.rotation === 270;
  return {
    x: object.x,
    y: object.y,
    width: sideways ? object.depth : object.width,
    depth: sideways ? object.width : object.depth
  };
}

export function doorGeometry(door, room) {
  const horizontal = door.wall === 'top' || door.wall === 'bottom';
  const start = door.hinge === 'start';
  const hingeAt = door.offset + (start ? 0 : door.width);
  const tipAt = door.offset + (start ? door.width : 0);
  const baseline = door.wall === 'right' ? room.width : door.wall === 'bottom' ? room.depth : 0;
  const inward = door.wall === 'top' || door.wall === 'left' ? 1 : -1;
  const displacement = door.width * inward * (door.swing === 'in' ? 1 : -1);
  const hinge = horizontal ? { x: hingeAt, y: baseline } : { x: baseline, y: hingeAt };
  const closed = horizontal ? { x: tipAt, y: baseline } : { x: baseline, y: tipAt };
  const open = horizontal
    ? { x: hinge.x, y: hinge.y + displacement }
    : { x: hinge.x + displacement, y: hinge.y };
  const cross = (closed.x - hinge.x) * (open.y - hinge.y) - (closed.y - hinge.y) * (open.x - hinge.x);
  return { hinge, closed, open, sweep: cross > 0 ? 1 : 0 };
}

function overlaps(a, b) {
  return a.x < b.x + b.width - EPSILON && a.x + a.width > b.x + EPSILON &&
    a.y < b.y + b.depth - EPSILON && a.y + a.depth > b.y + EPSILON;
}

function outside(rect, room) {
  return rect.x < -EPSILON || rect.y < -EPSILON ||
    rect.x + rect.width > room.width + EPSILON || rect.y + rect.depth > room.depth + EPSILON;
}

function intersectsDoor(rect, shape, radius) {
  // Reflect the door's quarter circle into the positive quadrant, then find
  // the rectangle's nearest point to the hinge within that quadrant.
  const { hinge, closed, open } = shape;
  const dx = Math.sign(closed.x - hinge.x || open.x - hinge.x);
  const dy = Math.sign(closed.y - hinge.y || open.y - hinge.y);
  const x1 = dx * (rect.x - hinge.x);
  const x2 = dx * (rect.x + rect.width - hinge.x);
  const y1 = dy * (rect.y - hinge.y);
  const y2 = dy * (rect.y + rect.depth - hinge.y);
  if (Math.max(x1, x2) <= EPSILON || Math.max(y1, y2) <= EPSILON) return false;
  const closestX = Math.max(0, Math.min(x1, x2));
  const closestY = Math.max(0, Math.min(y1, y2));
  return Math.hypot(closestX, closestY) < radius - EPSILON;
}

export function warnings(plan) {
  const objects = [...plan.pillars, ...plan.items.filter(item => item.placed)]
    .map(object => ({ id: object.id, name: object.name, rect: bounds(object) }));
  const messages = [];
  for (const [index, object] of objects.entries()) {
    if (outside(object.rect, plan.room)) {
      messages.push({ ids: [object.id, 'room'], message: `「${object.name}」が部屋の外にはみ出しています。` });
    }
    for (let j = 0; j < index; j++) {
      const other = objects[j];
      if (overlaps(object.rect, other.rect)) {
        messages.push({ ids: [object.id, other.id], message: `「${object.name}」と「${other.name}」が重なっています。` });
      }
    }
  }
  for (const [index, door] of plan.doors.entries()) {
    const shape = doorGeometry(door, plan.room);
    for (const object of objects) {
      if (intersectsDoor(object.rect, shape, door.width)) {
        messages.push({ ids: [door.id, object.id], message: `「${object.name}」が「${door.name}」の開閉範囲に重なっています。` });
      }
    }
    if (door.swing === 'in' && outside({ ...shape.open, width: 0, depth: 0 }, plan.room)) {
      messages.push({ ids: [door.id, 'room'], message: `「${door.name}」を全開にすると壁に当たります。` });
    }
    for (let j = 0; j < index; j++) {
      const other = plan.doors[j];
      if (door.wall === other.wall && door.offset < other.offset + other.width - EPSILON &&
          other.offset < door.offset + door.width - EPSILON) {
        messages.push({ ids: [door.id, other.id], message: `「${door.name}」と「${other.name}」の開口部が重なっています。` });
      }
    }
  }
  return messages;
}

function edgeOf(plan, selection) {
  if (!selection || !['left', 'right', 'top', 'bottom'].includes(selection.side)) return null;
  const isRoom = selection.id === 'room';
  const object = isRoom ? { x: 0, y: 0, ...plan.room }
    : plan.items.find(item => item.id === selection.id && item.placed) ||
      plan.pillars.find(pillar => pillar.id === selection.id);
  if (!object) return null;
  const rect = bounds(object);
  const side = selection.side;
  const vertical = side === 'left' || side === 'right';
  const low = side === 'left' || side === 'top';
  const coordinate = vertical ? rect.x + (low ? 0 : rect.width) : rect.y + (low ? 0 : rect.depth);
  const start = vertical ? rect.y : rect.x;
  return { vertical, coordinate, start, end: start + (vertical ? rect.depth : rect.width),
    direction: (low ? -1 : 1) * (isRoom ? -1 : 1) };
}

export function measure(plan, edgeA, edgeB) {
  const a = edgeOf(plan, edgeA);
  const b = edgeOf(plan, edgeB);
  if (!a || !b || a.vertical !== b.vertical || a.direction === b.direction) return null;
  if (edgeA.id === edgeB.id && edgeA.id !== 'room') return null;
  const delta = b.coordinate - a.coordinate;
  if (delta * a.direction < -EPSILON) return null;
  const start = Math.max(a.start, b.start);
  const end = Math.min(a.end, b.end);
  if (end - start <= EPSILON) return null;
  const middle = (start + end) / 2;
  const distance = Math.abs(delta) < EPSILON ? 0 : Math.abs(delta);
  return a.vertical
    ? { x1: a.coordinate, y1: middle, x2: b.coordinate, y2: middle, distance }
    : { x1: middle, y1: a.coordinate, x2: middle, y2: b.coordinate, distance };
}
