const presets = {
  bed: ['ベッド', 100, 200],
  desk: ['デスク', 120, 60],
  sofa: ['ソファ', 160, 80],
  shelf: ['棚', 90, 35],
  table: ['テーブル', 120, 75],
  chair: ['椅子', 45, 45],
  other: ['その他', 60, 60]
};

const labels = { room: '部屋', item: '家具', pillar: '柱・出っ張り', door: 'ドア' };
const lists = { item: 'items', pillar: 'pillars', door: 'doors' };

function node(tag, className, content) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (content !== undefined) element.textContent = content;
  return element;
}

function button(label, className) {
  const el = node('button', className, label);
  el.type = 'button';
  return el;
}

function newValues(type, plan, kind) {
  if (type === 'room') return { ...plan.room };
  if (type === 'item') {
    const preset = Object.hasOwn(presets, kind) ? kind : 'bed';
    const [name, width, depth] = presets[preset];
    return {
      kind: preset, name: preset === 'other' ? '家具' : name, width, depth,
      x: center(plan.room.width, width), y: center(plan.room.depth, depth),
      placed: true, rotation: 0, decision: 'pending'
    };
  }
  if (type === 'pillar') return { name: '柱', width: 30, depth: 30, x: 0, y: 0 };
  return {
    name: 'ドア', wall: 'bottom', offset: 0, width: Math.min(80, plan.room.width),
    hinge: 'start', swing: 'in'
  };
}

function center(roomSpan, itemSpan) {
  return Math.max(0, Math.round((roomSpan - itemSpan) * 5) / 10);
}

function horizontal(wall) {
  return wall === 'top' || wall === 'bottom';
}

function fieldsGroup(parent) {
  const group = node('div', 'editor-fields');
  parent.append(group);
  return group;
}

function note(parent, content) {
  const paragraph = node('p', 'editor-note', content);
  parent.append(paragraph);
  return paragraph;
}

function labelledField(group, key, label, full) {
  const field = node('label', 'editor-field' + (full ? ' editor-field-full' : ''));
  field.htmlFor = 'editor-' + key;
  field.append(node('span', 'editor-label', label));
  group.append(field);
  return field;
}

export function createEditor(dialog, callbacks) {
  dialog.classList.add('editor-dialog');
  dialog.setAttribute('aria-labelledby', 'editor-title');

  function open(type, plan, id = null, presetKind = 'bed') {
    const newRoom = type === 'new-room';
    if (newRoom) type = 'room';
    if (!Object.hasOwn(labels, type)) throw new Error('未対応の編集項目です。');
    const existing = type === 'room' || id == null ? null : plan[lists[type]].find(obj => obj.id === id);
    if (id != null && type !== 'room' && !existing) return;
    const values = existing ?? newValues(type, plan, presetKind);
    const fields = {};
    const verb = existing || type === 'room' ? '編集' : '追加';
    const titleText = newRoom ? '新しい部屋を作る' : labels[type] + 'を' + verb;
    const header = node('header', 'editor-header');
    const title = node('h2', 'editor-title', titleText);
    title.id = 'editor-title';
    title.tabIndex = -1;
    const close = button('×', 'editor-close');
    close.setAttribute('aria-label', '閉じる');
    close.addEventListener('click', () => dialog.close());
    header.append(title, close);

    const form = node('form', 'editor-form');
    const body = node('div', 'editor-body');
    const basics = fieldsGroup(body);
    const error = node('p', 'editor-error');
    error.setAttribute('role', 'alert');
    error.hidden = true;
    const footer = node('footer', 'editor-footer');
    const actions = node('div', 'editor-actions');
    const cancel = button('キャンセル', 'editor-secondary');
    cancel.addEventListener('click', () => dialog.close());
    const save = button(newRoom ? '作成する' : verb === '追加' ? '追加する' : '変更を保存', 'editor-primary');
    save.type = 'submit';
    actions.append(cancel, save);
    footer.append(actions);
    form.append(body, footer);

    function initField(key, control) {
      control.id = 'editor-' + key;
      control.name = key;
      control.value = String(values[key]);
      fields[key] = control;
    }

    function textField(group, key, label) {
      const field = labelledField(group, key, label, true);
      const control = node('input', 'editor-control');
      control.required = true;
      control.maxLength = 80;
      initField(key, control);
      field.append(control);
    }

    function numberField(group, key, label, min) {
      const field = labelledField(group, key, label, false);
      const frame = node('span', 'editor-number');
      const control = node('input', 'editor-control');
      control.type = 'number';
      control.inputMode = 'decimal';
      control.required = true;
      control.step = '0.1';
      if (Math.abs(values[key] * 10 - Math.round(values[key] * 10)) > 1e-8) control.step = 'any';
      const coordinate = key === 'x' || key === 'y';
      control.min = String(coordinate ? -20000 : Math.min(min, values[key]));
      control.max = String(coordinate ? 20000 : 10000);
      initField(key, control);
      frame.append(control, node('span', 'editor-unit', 'cm'));
      field.append(frame);
    }

    function selectField(group, key, label, options, full = false) {
      const field = labelledField(group, key, label, full);
      const control = node('select', 'editor-control');
      for (const [value, text] of options) control.add(new Option(text, value));
      initField(key, control);
      field.append(control);
    }

    function coords(group) {
      numberField(group, 'x', '左の壁から', undefined);
      numberField(group, 'y', '上の壁から', undefined);
    }

    function positionSection() {
      const details = node('details', 'editor-details');
      details.append(node('summary', '', '配置位置を数値で指定'));
      const group = fieldsGroup(details);
      coords(group);
      note(details, '回転後の家具の左上を基準にします。');
      body.append(details);
      return details;
    }

    if (type === 'item') {
      selectField(basics, 'kind', '家具の種類', Object.entries(presets).map(([key, v]) => [key, v[0]]), true);
    }
    textField(basics, 'name', type === 'room' ? '部屋の名前' : '名前');

    if (type !== 'door') {
      numberField(basics, 'width', type === 'room' ? '幅（内寸）' : '幅', 0.1);
      numberField(basics, 'depth', type === 'room' ? '奥行き（内寸）' : '奥行き', 0.1);
    }
    if (type === 'room') {
      note(body, '幅は平面図の横方向、奥行きは縦方向です。壁の内側から内側までを入力してください。');
    } else if (type === 'item') {
      selectField(basics, 'rotation', '向き', [0, 90, 180, 270].map(a => [String(a), a + '°']));
      selectField(basics, 'decision', '引っ越しの判断', [['pending', '保留'], ['keep', '持参'], ['replace', '買い替え候補']]);
      const placement = node('label', 'editor-checkbox');
      const check = node('input');
      check.type = 'checkbox';
      check.checked = values.placed;
      placement.append(check, node('span', '', '平面図に配置する'));
      body.append(placement);
      fields.placed = check;
      const details = positionSection();
      const reflectPlacement = () => {
        details.hidden = !check.checked;
        fields.x.disabled = fields.y.disabled = !check.checked;
      };
      reflectPlacement();
      check.addEventListener('change', reflectPlacement);
      if (!existing) {
        let positionEdited = false;
        let nameEdited = false;
        fields.name.addEventListener('input', () => { nameEdited = true; });
        for (const input of [fields.x, fields.y]) {
          input.addEventListener('input', () => { positionEdited = true; });
        }
        fields.kind.addEventListener('change', () => {
          const [name, width, depth] = presets[fields.kind.value];
          if (!nameEdited) fields.name.value = fields.kind.value === 'other' ? '家具' : name;
          fields.width.value = width;
          fields.depth.value = depth;
          if (!positionEdited) {
            const turned = Number(fields.rotation.value) % 180 !== 0;
            fields.x.value = center(plan.room.width, turned ? depth : width);
            fields.y.value = center(plan.room.depth, turned ? width : depth);
          }
        });
      }
    } else if (type === 'pillar') {
      coords(basics);
      note(body, '柱の左上の位置を、部屋の左と上の壁からの距離で入力します。');
    } else {
      selectField(basics, 'wall', '取り付ける壁', [['top', '上の壁'], ['bottom', '下の壁'], ['left', '左の壁'], ['right', '右の壁']], true);
      numberField(basics, 'width', '開口幅', 0.1);
      numberField(basics, 'offset', '開口までの距離', 0);
      selectField(basics, 'hinge', '蝶番の位置', [['start', '左端'], ['end', '右端']]);
      selectField(basics, 'swing', '開く向き', [['in', '室内側'], ['out', '室外側']]);
      const direction = note(body, '');
      const reflectWall = () => {
        const isHorizontal = horizontal(fields.wall.value);
        fields.hinge.options[0].text = isHorizontal ? '開口の左端' : '開口の上端';
        fields.hinge.options[1].text = isHorizontal ? '開口の右端' : '開口の下端';
        direction.textContent = isHorizontal
          ? '開口までの距離は、平面図で壁の左端からドアの左端までを測ります。'
          : '開口までの距離は、平面図で壁の上端からドアの上端までを測ります。';
      };
      reflectWall();
      fields.wall.addEventListener('change', reflectWall);
    }
    body.append(error);

    if (existing) {
      const remove = button('削除', 'editor-delete');
      footer.prepend(remove);
      const confirm = node('div', 'editor-confirm');
      confirm.hidden = true;
      confirm.setAttribute('role', 'group');
      confirm.setAttribute('aria-label', '削除の確認');
      const question = node('p', '', '「' + existing.name + '」を削除しますか？');
      const back = button('戻る', 'editor-secondary');
      const yes = button('削除する', 'editor-danger');
      confirm.append(question, back, yes);
      footer.append(confirm);
      remove.addEventListener('click', () => {
        confirm.hidden = false;
        remove.hidden = actions.hidden = true;
        back.focus();
      });
      back.addEventListener('click', () => {
        confirm.hidden = true;
        remove.hidden = actions.hidden = false;
        remove.focus();
      });
      yes.addEventListener('click', () => {
        dialog.close();
        callbacks.remove(type, existing.id);
      });
    }

    form.addEventListener('invalid', event => {
      const details = event.target.closest('details');
      if (details) details.open = true;
    }, true);
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (actions.hidden) return;
      const data = {};
      for (const [key, field] of Object.entries(fields)) {
        if (field.disabled) data[key] = values[key];
        else if (field.type === 'checkbox') data[key] = field.checked;
        else if (field.type === 'number' || key === 'rotation') data[key] = Number(field.value);
        else data[key] = field.value.trim();
      }
      const report = (key, message) => {
        error.textContent = message;
        error.hidden = false;
        fields[key].focus();
      };
      if (!data.name) return report('name', '名前を入力してください。');
      if (type === 'door') {
        const length = horizontal(data.wall) ? plan.room.width : plan.room.depth;
        if (data.offset + data.width > length + 1e-8) {
          return report(data.width > length ? 'width' : 'offset',
            '開口までの距離と開口幅の合計が壁の長さ（' + length + ' cm）を超えています。');
        }
      } else if (type === 'room') {
        const badDoor = plan.doors.find(d => d.offset + d.width > (horizontal(d.wall) ? data.width : data.depth) + 1e-8);
        if (badDoor) return report(horizontal(badDoor.wall) ? 'width' : 'depth',
          'この寸法では「' + badDoor.name + '」が壁に収まりません。先にドアの位置か開口幅を変更してください。');
      }
      if (type !== 'room') data.id = existing?.id ?? crypto.randomUUID();
      dialog.close();
      callbacks.save(type, data, existing?.id ?? null);
    });
    form.addEventListener('input', () => { error.hidden = true; });
    dialog.replaceChildren(header, form);
    if (!dialog.open) dialog.showModal();
    title.focus({ preventScroll: true });
  }
  return { open };
}
