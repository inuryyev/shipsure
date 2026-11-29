const error = document.querySelector('#error');
function render(data) {
  for (const step of ['phone', 'code', 'name', 'workspace']) {
    document.getElementById(step).hidden = step !== data.next;
  }
  if (data.next === 'workspace') {
    document.querySelector('#identity').textContent = `${data.name} (account ${data.id})`;
    document.querySelector('#active-mode').textContent = data.activeMode;
    document.querySelector('#join').hidden = data.memberships.includes('provider');
    for (const mode of ['customer', 'provider']) {
      document.querySelector(`#${mode}-mode`).hidden = !data.memberships.includes(mode) || data.activeMode === mode;
    }
  }
}
async function request(action, payload) {
  error.textContent = '';
  try {
    const response = await fetch(`/api/${action}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    render(data);
  } catch (failure) { error.textContent = failure.message; }
}
for (const [step, action] of [['phone', 'start'], ['code', 'verify'], ['name', 'name']]) {
  document.querySelector(`#${step}-form`).addEventListener('submit', event => {
    event.preventDefault();
    request(action, Object.fromEntries(new FormData(event.target)));
  });
}
document.querySelector('#join').addEventListener('click', () => request('join', {}));
for (const mode of ['customer', 'provider']) {
  document.querySelector(`#${mode}-mode`).addEventListener('click', () => request('mode', { mode }));
}
fetch('/api/session').then(response => response.json()).then(render).catch(() => {
  error.textContent = 'Could not load the session';
});
