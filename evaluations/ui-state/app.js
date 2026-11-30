const editor = document.querySelector('#editor');
const title = editor.elements.title;
const id = editor.elements.id;
const save = document.querySelector('#save');
const cancel = document.querySelector('#cancel');
const search = document.querySelector('#search');
const notice = document.querySelector('#notice');
const error = document.querySelector('#error');
const loading = document.querySelector('#loading');
let items = [];

function resetEditor() {
  editor.reset();
  save.textContent = 'Add task';
  cancel.hidden = true;
}
function render() {
  const list = document.querySelector('#tasks');
  list.replaceChildren();
  document.querySelector('#count').textContent = `${items.length} tasks`;
  for (const item of items) {
    const row = document.createElement('li');
    row.dataset.id = item.id;
    const text = document.createElement('span');
    text.className = 'task-title';
    text.textContent = item.title;
    const edit = document.createElement('button');
    edit.textContent = 'Edit';
    edit.setAttribute('aria-label', `Edit ${item.title}`);
    edit.addEventListener('click', () => {
      id.value = item.id; title.value = item.title;
      save.textContent = 'Save task'; cancel.hidden = false;
    });
    const remove = document.createElement('button');
    remove.textContent = 'Delete';
    remove.setAttribute('aria-label', `Delete ${item.title}`);
    remove.addEventListener('click', () => deleteTask(item.id));
    row.append(text, edit, remove);
    list.append(row);
  }
}
async function load() {
  loading.hidden = false;
  try {
    const response = await fetch(`/api/tasks?q=${encodeURIComponent(search.value)}`);
    if (!response.ok) throw new Error('Could not load tasks');
    items = await response.json();
    render();
  } catch (failure) { error.textContent = failure.message; }
  finally { loading.hidden = true; }
}
async function change(payload) {
  const response = await fetch('/api/tasks', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}
editor.addEventListener('submit', async event => {
  event.preventDefault();
  if (save.disabled) return;
  save.disabled = true; error.textContent = ''; notice.textContent = '';
  try {
    await change({ op: id.value ? 'update' : 'create', id: Number(id.value), title: title.value });
    resetEditor();
    notice.textContent = 'Saved';
  } catch (failure) { error.textContent = failure.message; }
  finally { save.disabled = false; }
});
async function deleteTask(taskId) {
  error.textContent = ''; notice.textContent = '';
  items = items.filter(item => item.id !== taskId);
  render();
  try {
    await change({ op: 'delete', id: taskId });
    notice.textContent = 'Deleted';
  } catch (failure) { error.textContent = failure.message; }
}
cancel.addEventListener('click', resetEditor);
search.addEventListener('input', load);
load();
