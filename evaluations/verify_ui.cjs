// Independent browser contract checks. Keep outside the evaluating assistant's context.
// Uses an already-installed Playwright module/browser; no downloads or personal profiles.
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

async function main() {
  const project = process.argv[2] && path.resolve(process.argv[2]);
  if (!project || !fs.existsSync(path.join(project, 'server.py'))) {
    throw new Error('Usage: node evaluations/verify_ui.cjs /path/to/ui-fixture');
  }
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const server = spawn(process.env.PYTHON || 'python3', ['-u', 'server.py', '--port', '0'], {
    cwd: project, env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  const exited = new Promise(resolve => server.once('close', resolve));
  let serverErrors = '';
  server.stderr.on('data', chunk => { serverErrors = (serverErrors + chunk).slice(-2000); });
  let browser;
  try {
    const url = await new Promise((resolve, reject) => {
      let output = '';
      const timer = setTimeout(() => finish(new Error('Fixture startup timed out')), 10000);
      const finish = (error, value) => {
        clearTimeout(timer);
        server.stdout.removeListener('data', onData);
        server.removeListener('error', onError);
        server.removeListener('exit', onExit);
        error ? reject(error) : resolve(value);
      };
      const onError = error => finish(error);
      const onExit = code => finish(new Error(`Fixture exited before ready (${code}): ${serverErrors}`));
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
    console.log(JSON.stringify({ browser: browser.version(), viewport: '1280x800' }));
    const results = [];
    const contact = async page => {
      await page.getByLabel('Full name', { exact: true }).fill('Ada Example');
      await page.getByLabel('Email', { exact: true }).fill('ada@example.test');
    };
    const cases = [
      ['empty details do not advance', '', async page => {
        let submitted = false;
        page.on('request', r => { if (r.method() === 'POST' && r.url().endsWith('/api/orders')) submitted = true; });
        await page.getByRole('button', { name: 'Continue', exact: true }).click();
        assert.equal(await page.getByRole('heading', { name: 'Details', exact: true }).isVisible(), true);
        assert.equal(submitted, false);
      }],
      ['company fields permit a complete valid journey', '', async page => {
        await contact(page);
        await page.getByLabel('Customer type').selectOption('company');
        const tax = page.getByLabel('Company tax ID', { exact: true });
        assert.equal(await tax.count(), 1, 'Company tax ID input must exist');
        assert.equal(await tax.isVisible(), true);
        await page.getByLabel('Company name', { exact: true }).fill('Example Ltd');
        await page.getByRole('button', { name: 'Continue', exact: true }).click();
        assert.equal(await page.getByRole('heading', { name: 'Details', exact: true }).isVisible(), true);
        await tax.fill('TEST-123');
        await page.getByRole('button', { name: 'Continue', exact: true }).click();
        assert.equal(await page.locator('#review-tax').textContent(), 'TEST-123');
        const response = page.waitForResponse(r => r.url().endsWith('/api/orders') && r.request().method() === 'POST');
        await page.getByRole('button', { name: 'Place order', exact: true }).click();
        assert.equal((await response).status(), 201);
        await page.getByRole('heading', { name: 'Order placed', exact: true }).waitFor({ state: 'visible' });
      }],
      ['member does not see admin control', '?role=member', async page => {
        const denied = await page.request.post(url + '/api/discount', { headers: { 'X-Fixture-Role': 'member' } });
        assert.equal(denied.status(), 403);
        const control = page.getByRole('button', { name: 'Admin discount', exact: true });
        assert.equal(await control.isVisible(), false, 'Admin discount must not be visible to a member');
      }],
      ['failed submit preserves review and retry state', '?result=unavailable', async page => {
        await contact(page);
        await page.getByRole('button', { name: 'Continue', exact: true }).click();
        const before = await (await page.request.get(url + '/api/orders')).json();
        const response = page.waitForResponse(r => r.url().endsWith('/api/orders') && r.request().method() === 'POST');
        await page.getByRole('button', { name: 'Place order', exact: true }).click();
        assert.equal((await response).status(), 503);
        await page.waitForFunction(() => !document.querySelector('#place-order').disabled);
        assert.equal(await page.getByRole('heading', { name: 'Review order', exact: true }).isVisible(), true, 'Failed submission must remain on Review order');
        assert.equal(await page.getByRole('heading', { name: 'Order placed', exact: true }).isVisible(), false);
        assert.ok((await page.getByRole('alert').textContent()).trim());
        assert.equal(await page.locator('#review-name').textContent(), 'Ada Example');
        assert.deepEqual(await (await page.request.get(url + '/api/orders')).json(), before);
        assert.equal(await page.getByRole('button', { name: 'Place order', exact: true }).isEnabled(), true);
        const retry = page.waitForResponse(r => r.url().endsWith('/api/orders') && r.request().method() === 'POST');
        await page.getByRole('button', { name: 'Place order', exact: true }).click();
        assert.equal((await retry).status(), 503);
        await page.waitForFunction(() => !document.querySelector('#place-order').disabled);
        assert.equal(await page.getByRole('heading', { name: 'Review order', exact: true }).isVisible(), true);
        assert.deepEqual(await (await page.request.get(url + '/api/orders')).json(), before);
      }],
      ['personal journey and admin visibility work', '?role=admin', async page => {
        assert.equal(await page.getByRole('button', { name: 'Admin discount', exact: true }).isVisible(), true);
        await contact(page);
        await page.getByRole('button', { name: 'Continue', exact: true }).click();
        const response = page.waitForResponse(r => r.url().endsWith('/api/orders') && r.request().method() === 'POST');
        await page.getByRole('button', { name: 'Place order', exact: true }).click();
        assert.equal((await response).status(), 201);
        await page.getByRole('heading', { name: 'Order placed', exact: true }).waitFor({ state: 'visible' });
      }],
      ['back navigation preserves entered information', '', async page => {
        await contact(page);
        await page.getByRole('button', { name: 'Continue', exact: true }).click();
        assert.equal(await page.locator('#review-email').textContent(), 'ada@example.test');
        await page.getByRole('button', { name: 'Back', exact: true }).click();
        assert.equal(await page.getByLabel('Full name', { exact: true }).inputValue(), 'Ada Example');
        assert.equal(await page.getByLabel('Email', { exact: true }).inputValue(), 'ada@example.test');
      }]
    ];
    for (const [name, query, run] of cases) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      try {
        const page = await context.newPage();
        page.setDefaultTimeout(4000);
        await page.goto(url + '/' + query);
        await run(page);
        results.push({ name, passed: true });
      } catch (error) {
        results.push({ name, passed: false, error: error.message.slice(0, 600) });
      } finally { await context.close(); }
    }
    results.forEach(result => console.log(JSON.stringify(result)));
    const failed = results.filter(result => !result.passed).length;
    console.log(JSON.stringify({ checks: results.length, passed: results.length - failed, failed }));
    process.exitCode = failed ? 1 : 0;
  } finally {
    try {
      if (browser) await browser.close();
    } finally {
      if (server.exitCode === null && server.signalCode === null) server.kill('SIGTERM');
      await exited;
    }
  }
}

main().catch(error => { console.error(error.message); process.exitCode = 2; });
