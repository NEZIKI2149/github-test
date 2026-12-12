const FORMAT = 'room-layout-plan';
const VERSION = 1;
const STORAGE_KEY = FORMAT + ':v1';
const MAX_BYTES = 2 * 1024 * 1024;
const MAX_OBJECTS = 500;

function fail(message) {
  throw new Error(message);
}

function record(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    fail(`${label}のデータが正しくありません。`);
  }
  return value;
}

function name(value) {
  if (typeof value !== 'string' || !value.trim() || value.length > 80) {
    fail('名前には1〜80文字の文字列を指定してください。');
  }
  return value;
}

function number(value, label, min, max, includeMin = true) {
  if (!Number.isFinite(value) || value > max || (includeMin ? value < min : value <= min)) {
    fail(`${label}が入力できる範囲を超えているか、数値が正しくありません。`);
  }
  return value;
}

function choice(value, values, label) {
  if (!values.includes(value)) fail(`${label}の値が正しくありません。`);
  return value;
}

function dimensions(value) {
  return {
    width: number(value.width, '幅', 0, 10000, false),
    depth: number(value.depth, '奥行き', 0, 10000, false)
  };
}

function position(value) {
  return {
    x: number(value.x, '横の位置', -20000, 20000),
    y: number(value.y, '縦の位置', -20000, 20000)
  };
}

function copyPlan(input) {
  record(input, '配置');
  const roomData = record(input.room, '部屋');
  const room = { name: name(roomData.name), ...dimensions(roomData) };
  const groups = [input.items, input.pillars, input.doors];
  if (!groups.every(Array.isArray)) fail('家具・柱・ドアの一覧が正しくありません。');
  if (groups.reduce((sum, group) => sum + group.length, 0) > MAX_OBJECTS) {
    fail(`家具・柱・ドアは合計${MAX_OBJECTS}個まで保存できます。`);
  }
  const ids = new Set(['room']);
  function identity(value) {
    record(value, '家具・柱・ドア');
    const { id } = value;
    if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(id) || ids.has(id)) {
      fail('家具・柱・ドアの識別子が重複しているか、形式が正しくありません。');
    }
    ids.add(id);
    return { id, name: name(value.name) };
  }
  const items = input.items.map(item => ({
    ...identity(item), ...dimensions(item), ...position(item),
    rotation: choice(item.rotation, [0, 90, 180, 270], '家具の向き'),
    placed: choice(item.placed, [true, false], '家具の配置状態'),
    kind: choice(item.kind, ['bed', 'desk', 'sofa', 'shelf', 'table', 'chair', 'other'], '家具の種類'),
    decision: choice(item.decision, ['pending', 'keep', 'replace'], '家具の持参判断')
  }));
  const pillars = input.pillars.map(pillar => ({ ...identity(pillar), ...dimensions(pillar), ...position(pillar) }));
  const doors = input.doors.map(value => {
    const door = {
      ...identity(value),
      wall: choice(value.wall, ['top', 'right', 'bottom', 'left'], 'ドアの壁'),
      offset: number(value.offset, 'ドアの位置', 0, 10000),
      width: number(value.width, 'ドアの開口幅', 0, 10000, false),
      hinge: choice(value.hinge, ['start', 'end'], '蝶番の位置'),
      swing: choice(value.swing, ['in', 'out'], 'ドアの開く向き')
    };
    const length = door.wall === 'top' || door.wall === 'bottom' ? room.width : room.depth;
    if (door.offset + door.width > length + 1e-8) {
      fail(`「${door.name}」の開口部が壁からはみ出しています。`);
    }
    return door;
  });
  return { room, items, pillars, doors };
}

export function serialize(plan) {
  return JSON.stringify({ format: FORMAT, version: VERSION, plan: copyPlan(plan) }, null, 2);
}

export function parseFile(text) {
  if (typeof text !== 'string' || text.length > MAX_BYTES || new TextEncoder().encode(text).length > MAX_BYTES) {
    fail('2MB以下の配置ファイルを選んでください。');
  }
  let data;
  try {
    data = JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch {
    fail('配置ファイルを読み取れません。書き出したJSONファイルを選んでください。');
  }
  if (data?.format !== FORMAT) fail('このサイトで書き出した配置ファイルを選んでください。');
  if (data.version !== VERSION) fail('このバージョンの配置ファイルには対応していません。');
  return copyPlan(data.plan);
}

export function readLocal() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === null ? null : parseFile(saved);
  } catch {
    return null;
  }
}

export function writeLocal(plan) {
  const text = serialize(plan);
  try {
    localStorage.setItem(STORAGE_KEY, text);
  } catch {
    fail('この端末に自動保存できません。配置ファイルを書き出して保存してください。');
  }
}
