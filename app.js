const KEY = 'launchpad';
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0]; // Monday first

function defaults() {
  return {
    types: [{ id: 'coop', name: '🏥 Co-op' }, { id: 'job', name: '💼 Part-time job' }],
    schedule: { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] }, // getDay() -> [{ typeId, time }]
    lastDate: '',
    ticks: [],
    oneThing: { text: '', done: false },
    dump: [],
  };
}

// New day: clear ticks; clear One Thing only if it was finished (unfinished stays).
function newDay(state, today) {
  if (state.lastDate === today) return state;
  return {
    ...state,
    lastDate: today,
    ticks: [],
    oneThing: state.oneThing.done ? { text: '', done: false } : state.oneThing,
  };
}

function todayString(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

if (typeof document === 'undefined') {
  module.exports = { newDay, defaults, todayString }; // for test.js under Node
} else {
  start();
}

function start() {
  const $ = (id) => document.getElementById(id);
  let state;
  try {
    state = { ...defaults(), ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    state = defaults();
  }
  const save = () => localStorage.setItem(KEY, JSON.stringify(state));

  function el(tag, props = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) k in n ? (n[k] = v) : n.setAttribute(k, v);
    n.append(...kids);
    return n;
  }

  function checkDay() {
    const next = newDay(state, todayString());
    if (next !== state) {
      state = next;
      save();
      if (!$('home').hidden) renderHome();
    }
  }

  // ---------- Home ----------
  function renderHome() {
    const now = new Date();
    $('date').textContent = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

    const names = Object.fromEntries(state.types.map((t) => [t.id, t.name]));
    const items = (state.schedule[now.getDay()] || []).filter((e) => names[e.typeId]);
    $('blocks').replaceChildren(...items.map((e) => {
      const key = `${e.typeId}@${e.time}`;
      const done = state.ticks.includes(key);
      const b = el('button', { className: 'block' + (done ? ' done' : ''), 'aria-pressed': done },
        el('span', { className: 'name' }, names[e.typeId]),
        el('span', { className: 'time' }, e.time));
      b.onclick = () => {
        state.ticks = done ? state.ticks.filter((k) => k !== key) : [...state.ticks, key];
        save();
        renderHome();
      };
      return el('li', {}, b);
    }));
    $('no-blocks').hidden = items.length > 0;

    $('one-text').value = state.oneThing.text;
    $('one-done').textContent = state.oneThing.done ? '✓ Done' : 'Done';
    $('one-done').setAttribute('aria-pressed', state.oneThing.done);
    $('one-done').parentElement.classList.toggle('done', state.oneThing.done);

    $('dump').replaceChildren(...state.dump.map((text, i) => {
      const x = el('button', { className: 'x', 'aria-label': 'Remove' }, '✕');
      x.onclick = () => { state.dump.splice(i, 1); save(); renderHome(); };
      return el('li', {}, el('span', {}, text), x);
    }));
    $('dump-clear').hidden = state.dump.length === 0;
  }

  $('one-text').oninput = (e) => { state.oneThing.text = e.target.value; save(); };
  $('one-done').onclick = () => {
    if (!state.oneThing.text.trim()) return $('one-text').focus();
    state.oneThing.done = !state.oneThing.done;
    save();
    renderHome();
  };

  $('dump-form').onsubmit = (e) => {
    e.preventDefault();
    const text = $('dump-text').value.trim();
    if (!text) return;
    state.dump.unshift(text);
    $('dump-text').value = '';
    save();
    renderHome();
  };
  $('dump-clear').onclick = () => {
    if (!confirm('Clear the whole brain dump?')) return;
    state.dump = [];
    save();
    renderHome();
  };

  // ---------- Settings ----------
  function renderSettings() {
    $('types').replaceChildren(...state.types.map((t) => {
      const name = el('input', { type: 'text', value: t.name, 'aria-label': 'Block type name' });
      name.oninput = () => { t.name = name.value; save(); };
      const x = el('button', { className: 'x', 'aria-label': `Delete ${t.name}` }, '✕');
      x.onclick = () => {
        if (!confirm(`Delete "${t.name}"? It is also removed from your week.`)) return;
        state.types = state.types.filter((o) => o !== t);
        for (const d in state.schedule) state.schedule[d] = state.schedule[d].filter((e) => e.typeId !== t.id);
        save();
        renderSettings();
      };
      return el('li', { className: 'row' }, name, x);
    }));

    $('week').replaceChildren(...WEEK_ORDER.map((d) => {
      const rows = state.schedule[d].map((entry, i) => {
        const select = el('select', { 'aria-label': `${DAY_NAMES[d]} block` },
          ...state.types.map((t) => el('option', { value: t.id, selected: t.id === entry.typeId }, t.name)));
        select.onchange = () => { entry.typeId = select.value; save(); };
        const time = el('input', { type: 'text', className: 'time-in', value: entry.time, placeholder: '07:00–16:00', 'aria-label': 'Time' });
        time.oninput = () => { entry.time = time.value; save(); };
        const x = el('button', { className: 'x', 'aria-label': 'Remove block' }, '✕');
        x.onclick = () => { state.schedule[d].splice(i, 1); save(); renderSettings(); };
        return el('div', { className: 'row' }, select, time, x);
      });
      const add = el('button', { className: 'link add', disabled: state.types.length === 0 }, '+ Add block');
      add.onclick = () => { state.schedule[d].push({ typeId: state.types[0].id, time: '' }); save(); renderSettings(); };
      return el('div', { className: 'day' }, el('h3', {}, DAY_NAMES[d]), ...rows, add);
    }));
  }

  $('type-form').onsubmit = (e) => {
    e.preventDefault();
    const name = $('type-name').value.trim();
    if (!name) return;
    state.types.push({ id: Date.now().toString(36), name });
    $('type-name').value = '';
    save();
    renderSettings();
  };

  function show(view) {
    $('home').hidden = view !== 'home';
    $('settings').hidden = view !== 'settings';
    view === 'home' ? renderHome() : renderSettings();
    scrollTo(0, 0);
  }
  $('open-settings').onclick = () => show('settings');
  $('close-settings').onclick = () => show('home');

  // ---------- Start ----------
  checkDay();
  show('home');
  document.addEventListener('visibilitychange', () => document.hidden || checkDay());
  setInterval(checkDay, 60_000); // catches midnight if the app stays open

  navigator.storage?.persist?.(); // ask the browser not to auto-delete our data
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
}
