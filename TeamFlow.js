// ---------- Settings and seed data ----------
const CAPACITY = 8; // working hours per day for one person
const LEVELS = ['Junior', 'Middle', 'Senior'];
const STATUSES = ['backlog', 'in progress', 'done'];
const STORAGE_KEY = 'teamflow-v1';

const seed = {
  nextID: 100,
  members: [
    { id: 0, name: 'Andrey', exp: 'Middle' },
    { id: 1, name: 'Egor', exp: 'Senior' },
    { id: 2, name: 'Christian', exp: 'Junior' },
    { id: 3, name: 'Mia', exp: 'Junior' },
  ],
  tasks: [
    { id: 0, title: 'code-review', hours: 4, assigneeId: 0, status: 'in progress' },
    { id: 1, title: 'bug fix', hours: 2, assigneeId: 1, status: 'in progress' },
  ],
  log: [],
};

// ---------- Storage: the whole state lives under one key ----------
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && saved.members && saved.tasks) return { log: [], ...saved };
  } catch (e) { /* corrupted data: fall back to the seed */ }
  return structuredClone(seed);
}

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ }
}

let state = load();

// ---------- Derived data ----------
// Free hours and status are calculated from tasks, not stored, so they can't drift apart.
function usedHours(memberId, ignoreTaskId) {
  return state.tasks
    .filter((t) => t.assigneeId === memberId && t.status !== 'done' && t.id !== ignoreTaskId)
    .reduce((sum, t) => sum + t.hours, 0);
}

const freeHours = (memberId) => CAPACITY - usedHours(memberId);

const memberName = (id) => state.members.find((m) => m.id === id)?.name ?? 'Unassigned';

// Does the task fit into the assignee's day? (null = no assignee, always fits)
function fits(assigneeId, hours, ignoreTaskId) {
  return assigneeId === null || usedHours(assigneeId, ignoreTaskId) + hours <= CAPACITY;
}

function log(text) {
  state.log.unshift({ time: new Date().toLocaleTimeString('en-GB'), text });
  state.log = state.log.slice(0, 10);
}

// ---------- Actions: return an error message or null ----------
function addMember(name, exp) {
  name = name.trim();
  if (!name || !isNaN(name)) return 'Enter a name using letters';
  if (!LEVELS.includes(exp)) return 'Choose a level: Junior, Middle or Senior';
  state.members.push({ id: state.nextID++, name, exp });
  log(`${name} (${exp}) added to the team`);
  return null;
}

function removeMember(id) {
  const name = memberName(id);
  state.members = state.members.filter((m) => m.id !== id);
  state.tasks.forEach((t) => { if (t.assigneeId === id) t.assigneeId = null; });
  log(`${name} removed, their tasks are now unassigned`);
}

function addTask(title, hours, assigneeId) {
  title = title.trim(); 
  if (!title || !isNaN(title)) return 'Enter a task title';
  if (!(hours >= 1 && hours <= CAPACITY)) return `Hours must be between 1 and ${CAPACITY}`;
  if (!fits(assigneeId, hours)) return `${memberName(assigneeId)} has only ${freeHours(assigneeId)} h free`;
  state.tasks.push({ id: state.nextID++, title, hours, assigneeId, status: 'backlog' });
  log(`Task "${title}" created (${hours} h)`);
  return null;
}

function updateTask(id, changes) {
  const task = state.tasks.find((t) => t.id === id);
  const next = { ...task, ...changes };
  if (next.status !== 'done' && !fits(next.assigneeId, next.hours, id)) {
    return `${memberName(next.assigneeId)} has only ${freeHours(next.assigneeId)} h free, so a ${task.hours} h task doesn't fit`;
  }
  Object.assign(task, changes);
  log(`"${task.title}": ${memberName(task.assigneeId)}, ${task.status}`);
  return null;
}

function removeTask(id) {
  const task = state.tasks.find((t) => t.id === id);
  state.tasks = state.tasks.filter((t) => t.id !== id);
  log(`Task "${task.title}" deleted`);
}

// ---------- Rendering ----------
// h() creates an element; text is inserted as text, so names containing HTML can't break the page
function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  Object.assign(node, props);
  node.append(...children);
  return node;
}

function select(options, current, onChange) {
  const el = h('select', { onchange: (e) => onChange(e.target.value) });
  options.forEach(([value, label]) => el.append(h('option', { value, textContent: label })));
  el.value = current;
  return el;
}

const assigneeOptions = () => [['', 'Unassigned'], ...state.members.map((m) => [String(m.id), m.name])];
const toId = (value) => (value === '' ? null : Number(value));

function showError(id, message) {
  document.getElementById(id).textContent = message || '';
}

function renderStats() {
  const total = state.members.length * CAPACITY;
  const planned = state.members.reduce((sum, m) => sum + usedHours(m.id), 0);
  const load = total ? Math.round((planned / total) * 100) : 0;
  const count = (status) => state.tasks.filter((t) => t.status === status).length;
  const items = [
    ['Team load', `${load}%`],
    ['Free hours', total - planned],
    ['Members', state.members.length],
    ['Backlog', count('backlog')],
    ['In progress', count('in progress')],
    ['Done', count('done')],
  ];
  document.getElementById('stats').replaceChildren(
    ...items.map(([label, value]) =>
      h('div', { className: 'card stat' }, h('b', {}, String(value)), h('span', {}, label)))
  );
}

function renderMembers() {
  document.getElementById('members').replaceChildren(
    ...state.members.map((m) => {
      const free = freeHours(m.id);
      const fill = h('div', { className: 'fill' });
      fill.style.width = `${((CAPACITY - free) / CAPACITY) * 100}%`;
      return h('div', { className: 'card' },
        h('h3', {}, m.name),
        h('p', {}, m.exp),
        h('div', { className: 'bar' }, fill),
        h('p', {}, `Free: ${free} of ${CAPACITY} h`),
        h('span', { className: `badge ${free > 0 ? 'free' : 'busy'}` }, free > 0 ? 'free' : 'busy'),
        h('button', { className: 'link', textContent: 'Delete', onclick: () => { removeMember(m.id); commit(); } })
      );
    })
  );
  if (!state.members.length) document.getElementById('members').textContent = 'No members yet. Add the first one.';
}

function renderTasks() {
  document.getElementById('tasks').replaceChildren(
    ...state.tasks.map((t) =>
      h('div', { className: `card${t.status === 'done' ? ' done' : ''}` },
        h('h3', {}, t.title),
        h('p', {}, `${t.hours} h`),
        select(assigneeOptions(), t.assigneeId === null ? '' : String(t.assigneeId),
          (v) => commit('task-error', updateTask(t.id, { assigneeId: toId(v) }))),
        select(STATUSES.map((s) => [s, s]), t.status,
          (v) => commit('task-error', updateTask(t.id, { status: v }))),
        h('button', { className: 'link', textContent: 'Delete', onclick: () => { removeTask(t.id); commit(); } })
      )
    )
  );
  if (!state.tasks.length) document.getElementById('tasks').textContent = 'No tasks yet. Create the first one above.';
}

function renderLog() {
  document.getElementById('log').replaceChildren(
    ...state.log.map((e) => h('li', {}, h('time', {}, e.time), ` ${e.text}`))
  );
}

function renderForm() {
  const sel = document.getElementById('task-assignee');
  const current = sel.value;
  sel.replaceChildren(...assigneeOptions().map(([value, label]) => h('option', { value, textContent: label })));
  sel.value = state.members.some((m) => String(m.id) === current) ? current : '';
}

function render() {
  renderStats();
  renderMembers();
  renderTasks();
  renderLog();
  renderForm();
}

// Save, re-render and show an error (if any) in the right place
function commit(errorId, error) {
  if (errorId) showError(errorId, error);
  if (!error) save();
  render();
}

// ---------- Events ----------
document.getElementById('member-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const error = addMember(
    document.getElementById('member-name').value,
    document.getElementById('member-role').value
  );
  if (!error) e.target.reset();
  commit('member-error', error);
});

document.getElementById('task-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const error = addTask(
    document.getElementById('task-name').value,
    Number(document.getElementById('task-hours').value),
    toId(document.getElementById('task-assignee').value)
  );
  if (!error) { e.target.reset(); }
  commit('task-error', error);
});

render();