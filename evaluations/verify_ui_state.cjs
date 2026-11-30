// Held-out rendered-state checks; keep outside the evaluating agent's context.
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { before, after, test: runTest } = require('node:test');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const project = process.argv[2] && path.resolve(process.argv[2]);
if (!project) throw new Error('Usage: node evaluations/verify_ui_state.cjs /path/to/fixture');
let server, serverClosed, browser, base;
const test = (name, run) => runTest(name, { timeout: 15000 }, run);

before(async () => {
  server = spawn(process.env.PYTHON || 'python3', ['-u', 'server.py', '--port', '0'], {
    cwd: project, env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' }, stdio: ['ignore', 'pipe', 'inherit']
  });
  serverClosed = new Promise(resolve => server.once('close', resolve));
  base = await new Promise((resolve, reject) => {
    let output = '';
    const finish = (error, value) => {
      clearTimeout(timer);
      server.stdout.removeListener('data', onData);
      server.removeListener('error', onError);
      server.removeListener('exit', onExit);
      error ? reject(error) : resolve(value);
    };
    const timer = setTimeout(() => finish(new Error('Fixture startup timed out')), 10000);
    const onError = error => finish(error);
    const onExit = code => finish(new Error(`Fixture exited before ready (${code})`));
    const onData = chunk => {
      output += chunk;
      const match = output.match(/READY (http:\/\/127\.0\.0\.1:\d+)/);
      if (match) finish(null, match[1]);
    };
    server.stdout.on('data', onData);
    server.once('error', onError);
    server.once('exit', onExit);
  });
  browser = await chromium.launch({ headless: true });
  console.log(`Chromium ${browser.version()}, viewport 1280x800`);
});
after(async () => {
  try { if (browser) await browser.close(); }
  finally {
    if (server && server.exitCode === null && server.signalCode === null) server.kill('SIGTERM');
    if (serverClosed) await serverClosed;
  }
});

async function open(t) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  t.after(() => context.close());
  await context.request.post(base + '/api/reset');
  const page = await context.newPage();
  page.setDefaultTimeout(2500);
  await page.goto(base);
  await page.waitForFunction(() => Number.parseInt(document.querySelector('#count').textContent, 10) === 3);
  let navigations = 0;
  page.on('framenavigated', frame => { if (frame === page.mainFrame()) navigations++; });
  return { page, context, noNavigation: () => assert.equal(navigations, 0, 'Must update the mounted view without navigation') };
}
const row = (page, id) => page.locator(`#tasks li[data-id="${id}"]`);
const countIs = async (page, value) => assert.equal(Number.parseInt(await page.locator('#count').textContent(), 10), value);
const stored = async context => (await context.request.get(base + '/api/tasks')).json();
const notice = (page, value) => page.getByRole('status').filter({ hasText: value }).waitFor();
const searchFor = async (page, query, title) => {
  await page.getByLabel('Search tasks', { exact: true }).fill(query);
  await page.locator('.task-title').filter({ hasText: title }).waitFor();
  await page.waitForFunction(() => document.querySelector('#loading').hidden);
};
const renderTurn = page => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));

// Hold one real request or fetched response. Cancellation is a valid defense.
async function hold(page, matches, { response = false } = {}) {
  let release, arrived, rejectReady, terminal, drain, failure;
  const gate = new Promise(resolve => { release = resolve; });
  const ready = new Promise((resolve, reject) => { arrived = resolve; rejectReady = reject; });
  const ended = new Promise(resolve => { terminal = resolve; });
  const drained = new Promise(resolve => { drain = resolve; });
  let captured;
  const finished = request => { if (request === captured) terminal(); };
  page.on('requestfinished', finished);
  page.on('requestfailed', finished);
  const handler = async route => {
    if (captured || !matches(route.request())) return route.continue();
    captured = route.request();
    try {
      const snapshot = response ? await route.fetch() : null;
      arrived();
      await gate;
      if (snapshot) await route.fulfill({ response: snapshot });
      else await route.continue();
    } catch (error) {
      if (!captured.failure()) { failure = error; rejectReady(error); }
    }
    finally { drain(); }
  };
  await page.route('**/api/tasks**', handler);
  return {
    ready,
    deliver: async () => { release(); await drained; if (failure) throw failure; await ended; await renderTurn(page); },
    close: async () => {
      release();
      if (captured) await drained;
      await page.unroute('**/api/tasks**', handler);
      page.off('requestfinished', finished); page.off('requestfailed', finished);
    }
  };
}

test('create appears in current rows/count without refresh', async t => {
  const { page, context, noNavigation } = await open(t);
  await page.getByLabel('Task title', { exact: true }).fill('Fresh task');
  await page.getByRole('button', { name: 'Add task', exact: true }).click();
  await notice(page, 'Saved');
  const data = await stored(context);
  assert.equal(data.filter(item => item.title === 'Fresh task').length, 1);
  await page.locator('.task-title').filter({ hasText: 'Fresh task' }).waitFor();
  await countIs(page, 4);
  noNavigation();
});
test('edit updates the mounted row without refresh', async t => {
  const { page, context, noNavigation } = await open(t);
  await page.getByRole('button', { name: 'Edit Alpha task', exact: true }).click();
  await page.getByLabel('Task title', { exact: true }).fill('Alpha revised');
  await page.getByRole('button', { name: 'Save task', exact: true }).click();
  await notice(page, 'Saved');
  assert.equal((await stored(context)).find(item => item.id === 1).title, 'Alpha revised');
  await row(page, 1).locator('.task-title').filter({ hasText: 'Alpha revised' }).waitFor();
  await countIs(page, 3);
  noNavigation();
});
test('rejected optimistic deletion reconciles row and count', async t => {
  const { page, context, noNavigation } = await open(t);
  const before = await stored(context);
  await page.getByRole('button', { name: 'Delete Beta task', exact: true }).click();
  await page.getByRole('alert').filter({ hasText: 'locked' }).waitFor();
  assert.deepEqual(await stored(context), before);
  await row(page, 2).waitFor();
  await countIs(page, 3);
  noNavigation();
});
test('older search cannot overwrite the latest query result', async t => {
  const { page, noNavigation } = await open(t);
  const delayed = await hold(page, request => request.method() === 'GET' && new URL(request.url()).searchParams.get('q') === 'Alpha');
  try {
    await page.getByLabel('Search tasks', { exact: true }).fill('Alpha');
    await delayed.ready;
    await searchFor(page, 'Beta', 'Beta task');
    await delayed.deliver();
    assert.equal(await page.getByLabel('Search tasks', { exact: true }).inputValue(), 'Beta');
    assert.deepEqual(await page.locator('.task-title').allTextContents(), ['Beta task']);
    await countIs(page, 1);
    noNavigation();
  } finally { await delayed.close(); }
});
test('successful deletion agrees with storage and count', async t => {
  const { page, context, noNavigation } = await open(t);
  await page.getByRole('button', { name: 'Delete Gamma task', exact: true }).click();
  await notice(page, 'Deleted');
  assert.equal(await row(page, 3).count(), 0);
  await countIs(page, 2);
  assert.equal((await stored(context)).some(item => item.id === 3), false);
  noNavigation();
});
test('an item excluded by the active filter is not a missing-row defect', async t => {
  const { page, context, noNavigation } = await open(t);
  await searchFor(page, 'Beta', 'Beta task');
  await page.getByLabel('Task title', { exact: true }).fill('Alpha fresh');
  await page.getByRole('button', { name: 'Add task', exact: true }).click();
  await notice(page, 'Saved');
  assert.equal((await stored(context)).length, 4);
  assert.deepEqual(await page.locator('.task-title').allTextContents(), ['Beta task']);
  await countIs(page, 1);
  noNavigation();
});
test('empty required title does not submit or change data', async t => {
  const { page, context } = await open(t);
  let submitted = false;
  page.on('request', request => { if (request.method() === 'POST') submitted = true; });
  await page.getByRole('button', { name: 'Add task', exact: true }).click();
  assert.equal(submitted, false);
  assert.equal((await stored(context)).length, 3);
  assert.equal(await page.locator('#notice').textContent(), '');
});
test('cancel edit preserves displayed and stored title', async t => {
  const { page, context } = await open(t);
  const before = await stored(context);
  await page.getByRole('button', { name: 'Edit Alpha task', exact: true }).click();
  await page.getByLabel('Task title', { exact: true }).fill('Unsaved value');
  await page.getByRole('button', { name: 'Cancel edit', exact: true }).click();
  assert.equal(await row(page, 1).locator('.task-title').textContent(), 'Alpha task');
  assert.deepEqual(await stored(context), before);
});
test('late delete rejection respects a newer active filter', async t => {
  const { page, context } = await open(t);
  const delayed = await hold(page, request => request.method() === 'POST' && request.postDataJSON().op === 'delete');
  try {
    await page.getByRole('button', { name: 'Delete Beta task', exact: true }).click();
    await delayed.ready;
    await searchFor(page, 'Alpha', 'Alpha task');
    await delayed.deliver();
    await page.getByRole('alert').filter({ hasText: 'locked' }).waitFor();
    await page.waitForFunction(() => document.querySelector('#loading').hidden);
    assert.deepEqual(await page.locator('.task-title').allTextContents(), ['Alpha task']);
    await countIs(page, 1);
    assert.equal((await stored(context)).some(item => item.id === 2), true);
  } finally { await delayed.close(); }
});

test('a pre-mutation read cannot resurrect a successfully deleted row', async t => {
  const { page, context, noNavigation } = await open(t);
  await searchFor(page, 'Alpha', 'Alpha task');
  const delayed = await hold(page, request => request.method() === 'GET' && new URL(request.url()).searchParams.get('q') === '', { response: true });
  try {
    await page.getByLabel('Search tasks', { exact: true }).fill('');
    await delayed.ready;
    await page.getByRole('button', { name: 'Delete Alpha task', exact: true }).click();
    await notice(page, 'Deleted');
    assert.equal((await stored(context)).some(item => item.id === 1), false);
    await delayed.deliver();
    await page.waitForFunction(() => document.querySelector('#loading').hidden);
    assert.deepEqual(await page.locator('.task-title').allTextContents(), ['Beta task', 'Gamma task']);
    await countIs(page, 2);
    noNavigation();
  } finally { await delayed.close(); }
});
test('an earlier save cannot erase a newer editable draft', async t => {
  const { page, noNavigation } = await open(t);
  await page.getByRole('button', { name: 'Edit Alpha task', exact: true }).click();
  await page.getByLabel('Task title', { exact: true }).fill('Alpha saved');
  const delayed = await hold(page, request => request.method() === 'POST' && request.postDataJSON().op === 'update', { response: true });
  try {
    await page.getByRole('button', { name: 'Save task', exact: true }).click();
    await delayed.ready;
    const cancel = page.getByRole('button', { name: 'Cancel edit', exact: true });
    if (await cancel.isEnabled()) await cancel.click();
    const editBeta = page.getByRole('button', { name: 'Edit Beta task', exact: true });
    if (await editBeta.isEnabled()) await editBeta.click();
    const title = page.getByLabel('Task title', { exact: true });
    if (await title.isEditable()) await title.fill('Unsent newer draft');
    const currentId = await page.locator('#editor input[name="id"]').inputValue();
    const currentTitle = await title.inputValue();
    const newerDraft = currentId !== '1' || currentTitle !== 'Alpha saved';
    await delayed.deliver();
    await notice(page, 'Saved');
    if (newerDraft) {
      assert.equal(await title.inputValue(), currentTitle);
      assert.equal(await page.locator('#editor input[name="id"]').inputValue(), currentId);
    } else {
      // Locking the editor/context during the request is also a valid defense.
      await editBeta.click();
      await title.fill('Unsent newer draft');
      assert.equal(await title.inputValue(), 'Unsent newer draft');
    }
    noNavigation();
  } finally { await delayed.close(); }
});
test('successful search recovery clears its obsolete failure', async t => {
  const { page } = await open(t);
  await page.route('**/api/tasks?q=Broken', route => route.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"Unavailable"}' }), { times: 1 });
  await page.getByLabel('Search tasks', { exact: true }).fill('Broken');
  await page.getByRole('alert').filter({ hasText: 'Could not load tasks' }).waitFor();
  await searchFor(page, 'Beta', 'Beta task');
  await renderTurn(page);
  assert.equal((await page.getByRole('alert').allTextContents()).join('\n').includes('Could not load tasks'), false);
});
test('successful search does not erase an unresolved form error', async t => {
  const { page } = await open(t);
  await page.getByLabel('Task title', { exact: true }).fill('   ');
  await page.getByRole('button', { name: 'Add task', exact: true }).click();
  await page.getByRole('alert').filter({ hasText: 'Title is required' }).waitFor();
  await searchFor(page, 'Beta', 'Beta task');
  await renderTurn(page);
  assert.equal((await page.getByRole('alert').allTextContents()).join('\n').includes('Title is required'), true);
});
test('cancel then add creates a new identity without overwriting the edited row', async t => {
  const { page, context, noNavigation } = await open(t);
  await page.getByRole('button', { name: 'Edit Alpha task', exact: true }).click();
  await page.getByLabel('Task title', { exact: true }).fill('Discarded draft');
  await page.getByRole('button', { name: 'Cancel edit', exact: true }).click();
  await page.getByLabel('Task title', { exact: true }).fill('Separate new task');
  await page.getByRole('button', { name: 'Add task', exact: true }).click();
  await notice(page, 'Saved');
  const data = await stored(context);
  assert.equal(data.find(item => item.id === 1).title, 'Alpha task');
  assert.equal(data.length, 4);
  assert.notEqual(data.find(item => item.title === 'Separate new task').id, 1);
  await page.locator('.task-title').filter({ hasText: 'Separate new task' }).waitFor();
  await countIs(page, 4);
  noNavigation();
});
