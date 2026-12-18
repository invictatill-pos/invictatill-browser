'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
if (process.env.INVICTA_E2E_DEBUG === '1') process.env.DEBUG = 'pw:browser*';
const { _electron: electron } = require('playwright-core');

const root = path.resolve(__dirname, '..');

async function poll(fn, predicate, timeoutMs = 12_000) {
  const deadline = Date.now() + timeoutMs;
  let value;
  while (Date.now() < deadline) {
    value = await fn();
    if (predicate(value)) return value;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`Timed out waiting for browser state. Last value: ${JSON.stringify(value)}`);
}

async function main() {
  const log = (message) => process.stdout.write(`→ ${message}\n`);
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'invictatill-e2e-'));
  const localPagePath = path.join(profileDir, 'local-page.html');
  fs.writeFileSync(localPagePath, '<!doctype html><title>Local file compatibility</title><h1>Local file opened</h1>');
  const screenshotDir = process.env.INVICTA_E2E_SCREENSHOT_DIR
    ? path.resolve(process.env.INVICTA_E2E_SCREENSHOT_DIR)
    : null;
  if (screenshotDir) fs.mkdirSync(screenshotDir, { recursive: true });
  let whatsappRequestUserAgent = '';
  const server = http.createServer((request, response) => {
    if (request.url === '/chatgpt-login') {
      response.writeHead(302, {
        Location: '/chatgpt',
        'Set-Cookie': 'chatgpt-fixture=signed-in; Path=/; Max-Age=300; HttpOnly; SameSite=Lax',
      });
      response.end();
      return;
    }
    if (request.url === '/chatgpt') {
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      const signedIn = /chatgpt-fixture=signed-in/.test(request.headers.cookie || '');
      response.end('<!doctype html><meta charset="utf-8"><title>ChatGPT test page</title><main>' +
        (signedIn ? '<p id="signed-in">Signed in</p>' : '<a id="sign-in" href="/chatgpt-login">Log in</a>') + '</main>');
      return;
    }
    if (request.url === '/sidebar-site' || request.url === '/sidebar-site/next') {
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end(`<!doctype html><title>Sidebar site fixture</title><main>
        <label>Draft <input id="sidebar-draft"></label>
        <a id="sidebar-next" href="/sidebar-site/next">Next page</a>
      </main>`);
      return;
    }
    if (request.url === '/download-test') {
      const chunk = Buffer.alloc(32 * 1024, 'i');
      const totalChunks = 16;
      let sent = 0;
      response.writeHead(200, {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': 'attachment; filename="invicta-download-test.txt"',
        'Content-Length': String(chunk.length * totalChunks),
      });
      const timer = setInterval(() => {
        if (sent >= totalChunks || response.destroyed) {
          clearInterval(timer);
          if (!response.destroyed) response.end();
          return;
        }
        response.write(chunk);
        sent += 1;
      }, 60);
      return;
    }
    if (request.url === '/second') {
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end('<!doctype html><title>Second test page</title><h1>Second page</h1><button id="tab-usability" onclick="this.textContent = \'Other tab remains usable\'">Test tab interaction</button>');
      return;
    }
    if (request.url === '/editor-find') {
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end(`<!doctype html><title>Editor shortcut compatibility</title>
        <h1>Searchable browser text</h1>
        <button id="plain-focus">Searchable browser text</button>
        <textarea id="editor" aria-label="Code editor">Editor search text</textarea>
        <input id="editor-find" aria-label="Editor search" hidden>
        <script>
          document.getElementById('editor').addEventListener('keydown', (event) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'f') {
              event.preventDefault();
              event.stopPropagation();
              const search = document.getElementById('editor-find');
              search.hidden = false;
              search.focus();
            }
          });
        </script>`);
      return;
    }
    if (request.url === '/iframe-find') {
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end(`<!doctype html><title>Embedded editor compatibility</title>
        <h1>Embedded editor</h1><iframe title="Editor" src="http://localhost:${server.address().port}/editor-find"></iframe>`);
      return;
    }
    if (request.url === '/basic-auth-close') {
      response.writeHead(401, {
        'Content-Type': 'text/html; charset=utf-8',
        'WWW-Authenticate': 'Basic realm="Invicta Close"',
      });
      response.end('<!doctype html><title>Auth required</title><h1>Authentication required</h1>');
      return;
    }
    if (request.url === '/basic-auth') {
      const expectedAuth = 'Basic ' + Buffer.from('invicta:secret').toString('base64');
      if (request.headers.authorization !== expectedAuth) {
        response.writeHead(401, {
          'Content-Type': 'text/html; charset=utf-8',
          'WWW-Authenticate': 'Basic realm="Invicta Smoke"',
        });
        response.end('<!doctype html><title>Auth required</title><h1>Authentication required</h1>');
        return;
      }
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end('<!doctype html><title>Basic Auth OK</title><h1>Authenticated page</h1>');
      return;
    }
    if (request.url === '/login-test') {
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end(`<!doctype html>
        <title>Credential test page</title>
        <main>
          <h1>Sign in</h1>
          <form id="login-test-form">
            <label>Email <input id="login-user" name="username" type="email" autocomplete="username"></label>
            <label>Password <input id="login-password" name="password" type="password" autocomplete="current-password"></label>
            <button type="submit">Sign in</button>
          </form>
        </main>
        <script>document.getElementById('login-test-form').addEventListener('submit', function (event) { event.preventDefault(); });</script>`);
      return;
    }
    if (request.url === '/popup-login') {
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end(`<!doctype html>
        <title>Popup credential test</title>
        <form>
          <input id="popup-user" type="email" name="username" autocomplete="username">
          <input id="popup-password" type="password" name="password" autocomplete="current-password">
        </form>`);
      return;
    }
    if (request.url === '/whatsapp-test') {
      whatsappRequestUserAgent = String(request.headers['user-agent'] || '');
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end(`<!doctype html>
        <title>WhatsApp panel test</title>
        <style>
          html,body{height:100%;margin:0;background:#0b141a;color:#e9edef;font:16px system-ui}
          main{height:100%;display:grid;place-content:center;text-align:center;background:radial-gradient(circle,#17372d,#0b141a 56%)}
          .mark{width:74px;height:74px;display:grid;place-items:center;margin:0 auto 18px;border:2px solid #25d366;border-radius:50%;color:#25d366;font-size:34px}
          p{color:#8696a0}
        </style>
        <main><div><div class="mark">W</div><h1>WhatsApp side panel</h1><p>Persistent workspace session ready</p><output id="ua"></output></div></main>
        <script>document.getElementById('ua').textContent = navigator.userAgent;</script>`);
      return;
    }
    if (request.url.startsWith('/visual-validation')) {
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end('<!doctype html><title>Visual validation page with an intentionally extensive descriptive title for overflow testing</title><h1>Long history entry</h1>');
      return;
    }

    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    response.end('<!doctype html><title>Invicta smoke page</title><main><h1>Verified browser content</h1><p>Please review the report by Friday.</p><a href="/second">Next</a><a id="download-test" href="/download-test" download>Download</a></main>');
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });

  const address = server.address();
  const pageUrl = `http://127.0.0.1:${address.port}/`;
  const chatGptUrl = `http://localhost:${address.port}/chatgpt`;
  const electronEnvironment = {
    ...process.env,
    INVICTA_TEST_MODE: '1',
    INVICTA_TEST_DOWNLOAD_DIR: path.join(profileDir, 'downloads'),
    INVICTA_TEST_WHATSAPP_URL: `${pageUrl}whatsapp-test`,
    INVICTA_TEST_CHATGPT_URL: chatGptUrl,
  };
  delete electronEnvironment.ELECTRON_RUN_AS_NODE;
  let electronApp;
  const cspStyleViolations = [];

  try {
    log('Launching isolated Electron profile');
    electronApp = await electron.launch({
      args: ['.', '--dev', '--test-mode', `--user-data-dir=${profileDir}`],
      cwd: root,
      env: electronEnvironment,
      timeout: 30_000,
    });
    electronApp.on('console', (message) => {
      process.stderr.write(`[electron:${message.type()}] ${message.text()}\n`);
      if (/Refused to apply inline style/i.test(message.text())) cspStyleViolations.push(message.text());
    });

    log('Waiting for browser shell window');
    await electronApp.firstWindow({ timeout: 30_000 });
    const window = await poll(
      () => Promise.resolve(electronApp.windows()),
      (pages) => pages.some((page) => /renderer[\\/]index\.html/i.test(decodeURIComponent(page.url()))),
      30_000,
    ).then((pages) => pages.find((page) => /renderer[\\/]index\.html/i.test(decodeURIComponent(page.url()))));
    await window.waitForLoadState('domcontentloaded');
    let settledWindowSamples = 0;
    await poll(async () => {
      const native = await electronApp.evaluate(({ BrowserWindow }) => {
        const shell = BrowserWindow.getAllWindows().find((candidate) => !candidate.isDestroyed());
        return { maximized: shell.isMaximized(), contentSize: shell.getContentSize() };
      });
      const renderer = await window.evaluate(() => ({ width: innerWidth, height: innerHeight }));
      return { native, renderer };
    }, ({ native, renderer }) => {
      const settled = native.maximized &&
        Math.abs(renderer.width - native.contentSize[0]) <= 1 &&
        Math.abs(renderer.height - native.contentSize[1]) <= 1;
      settledWindowSamples = settled ? settledWindowSamples + 1 : 0;
      return settledWindowSamples >= 2;
    });
    const capture = async (fileName) => {
      if (!screenshotDir) return;
      const screenshotPath = path.join(screenshotDir, fileName);
      await window.screenshot({ path: screenshotPath, animations: 'disabled' });
      log(`Saved UI QA screenshot to ${screenshotPath}`);
    };
    const captureRemotePage = async (targetUrl, fileName) => {
      if (!screenshotDir) return;
      const dataUrl = await electronApp.evaluate(async ({ webContents }, url) => {
        const target = webContents.getAllWebContents().find((contents) => contents.getURL() === url);
        if (!target) return '';
        return (await target.capturePage()).toDataURL();
      }, targetUrl);
      if (!dataUrl.startsWith('data:image/png;base64,')) return;
      const screenshotPath = path.join(screenshotDir, fileName);
      fs.writeFileSync(screenshotPath, Buffer.from(dataUrl.split(',')[1], 'base64'));
      log(`Saved page-surface QA screenshot to ${screenshotPath}`);
    };
    const assertViewportContained = async (selectors, label) => {
      const geometry = await window.evaluate((requestedSelectors) => {
        const viewport = { width: window.innerWidth, height: window.innerHeight };
        return {
          viewport,
          documentWidth: document.documentElement.scrollWidth,
          elements: requestedSelectors.map((selector) => {
            const element = document.querySelector(selector);
            if (!element) return { selector, missing: true };
            const rect = element.getBoundingClientRect();
            return {
              selector,
              left: rect.left,
              right: rect.right,
              top: rect.top,
              bottom: rect.bottom,
              width: rect.width,
              height: rect.height,
              scrollWidth: element.scrollWidth,
              clientWidth: element.clientWidth,
            };
          }),
        };
      }, selectors);
      assert.ok(geometry.documentWidth <= geometry.viewport.width + 1,
        `${label} caused document overflow: ${JSON.stringify(geometry)}`);
      geometry.elements.forEach((item) => {
        assert.equal(item.missing, undefined, `${label} is missing ${item.selector}`);
        assert.ok(item.left >= -1 && item.right <= geometry.viewport.width + 1,
          `${label} pushed ${item.selector} outside the viewport: ${JSON.stringify(item)}`);
      });
      return geometry;
    };
    log('Browser shell loaded');
    assert.equal(await window.title(), 'InvictaTill Browser');
    assert.equal(await window.locator('#btn-chatgpt').count(), 1);
    await window.locator('#tabs-container').waitFor({ state: 'visible' });
    const modalParents = await window.evaluate(() => [
      'update-modal-backdrop',
      'site-info-modal-backdrop',
      'add-workspace-modal-backdrop',
      'passwords-modal-backdrop',
      'screen-picker-modal-backdrop',
      'command-backdrop',
    ].map((id) => ({ id, parent: document.getElementById(id).parentElement.tagName })));
    assert.ok(modalParents.every((item) => item.parent === 'BODY'),
      `Expected top-level modal backdrops, received ${JSON.stringify(modalParents)}`);
    const initialLayout = await assertViewportContained([
      '#titlebar', '#tabs-bar', '#nav-bar', '#app-rail', '#btn-whatsapp', '#btn-chatgpt', '#btn-browser-tools', '#new-tab-page', '.ntp-content', '#ntp-search-form', '#quick-links',
    ], 'Initial new-tab layout');
    assert.ok(initialLayout.elements.find((item) => item.selector === '.ntp-content').width >= 800,
      'Expected a usable desktop new-tab content width');
    await capture('01-new-tab.png');

    const library = window.locator('#ntp-library');
    const librarySummary = library.locator('summary');
    const libraryContents = library.locator('.ntp-columns');
    assert.equal(await libraryContents.isVisible(), false,
      'Bookmarks and recent browsing should start tucked away on a new tab');
    await librarySummary.focus();
    await librarySummary.press('Enter');
    await libraryContents.waitFor({ state: 'visible' });
    assert.equal(await window.locator('#bookmarks-heading').isVisible(), true);
    assert.equal(await window.locator('#recent-heading').isVisible(), true);
    await librarySummary.press('Space');
    await libraryContents.waitFor({ state: 'hidden' });
    await librarySummary.click();
    await libraryContents.waitFor({ state: 'visible' });
    await assertViewportContained(['#ntp-library', '.ntp-columns'], 'Expanded new-tab library');
    await capture('01-new-tab-library.png');
    await librarySummary.click();
    await libraryContents.waitFor({ state: 'hidden' });
    log('New-tab library stays quiet by default and opens by keyboard or click');

    const browserMenu = window.locator('#browser-menu');
    const browserTools = browserMenu.locator('#menu-browser-tools');
    const browserToolsSummary = browserTools.locator('summary');
    const openBrowserTool = async (selector) => {
      if (await browserMenu.isHidden()) await window.locator('#btn-menu').click();
      await browserMenu.waitFor({ state: 'visible' });
      if (!await browserTools.evaluate((details) => details.open)) await browserToolsSummary.click();
      await window.locator(selector).click();
      await browserMenu.waitFor({ state: 'hidden' });
    };

    await window.locator('#btn-add-workspace-open').click();
    const workspaceModal = window.locator('#add-workspace-modal-backdrop');
    await workspaceModal.waitFor({ state: 'visible' });
    await assertViewportContained([
      '#add-workspace-modal', '#add-workspace-form', '#ws-input-name', '#ws-icon-picker', '#ws-color-picker',
    ], 'Workspace dialog');
    const colorOptions = await window.locator('#ws-color-picker .ws-color-opt').evaluateAll((options) => options.map((option) => {
      const rect = option.getBoundingClientRect();
      return { width: rect.width, height: rect.height, label: option.getAttribute('aria-label') };
    }));
    assert.ok(colorOptions.every((option) => option.width >= 28 && option.height >= 28 && option.label),
      `Workspace colors are not usable: ${JSON.stringify(colorOptions)}`);
    assert.ok((await window.locator('#ws-input-name').boundingBox()).width >= 480,
      'Workspace name field collapsed instead of filling the form');
    await capture('01a-workspace-dialog.png');
    await window.locator('#btn-close-add-ws').click();
    await workspaceModal.waitFor({ state: 'hidden' });

    await window.locator('#btn-menu').click();
    await browserMenu.waitFor({ state: 'visible' });
    assert.equal(await window.locator('#btn-passwords').isVisible(), false,
      'Secondary browser tools should stay tucked away until requested');
    await browserToolsSummary.focus();
    await browserToolsSummary.press('Enter');
    for (const selector of ['#btn-mute', '#btn-split-screen', '#btn-screenshot', '#btn-passwords', '#btn-extensions']) {
      assert.equal(await window.locator(selector).isVisible(), true,
        `Browser menu did not expose ${selector}`);
    }
    await assertViewportContained(['#browser-menu', '#btn-passwords', '#btn-extensions'], 'Expanded browser tools');
    await browserToolsSummary.press('Space');
    assert.equal(await window.locator('#btn-passwords').isVisible(), false);
    await window.keyboard.press('Escape');
    await browserMenu.waitFor({ state: 'hidden' });
    log('Secondary browser tools remain accessible through keyboard disclosure');

    await openBrowserTool('#btn-passwords');
    const passwordsModal = window.locator('#passwords-modal-backdrop');
    await passwordsModal.waitFor({ state: 'visible' });
    await assertViewportContained([
      '#passwords-modal', '#save-password-form', '#pwd-input-domain', '#pwd-input-username', '#pwd-input-password', '#passwords-list',
    ], 'Password dialog');
    const passwordGridColumns = await window.locator('#save-password-form').evaluate((form) => getComputedStyle(form).gridTemplateColumns);
    assert.match(passwordGridColumns, /\S+\s+\S+/, 'Password dialog did not retain its desktop grid');
    await capture('01b-password-dialog.png');
    await window.locator('#btn-close-passwords').click();
    await passwordsModal.waitFor({ state: 'hidden' });

    await window.locator('#btn-menu').click();
    await browserMenu.waitFor({ state: 'visible' });
    await assertViewportContained(['#browser-menu'], 'Browser menu');
    await window.keyboard.press('Escape');
    await browserMenu.waitFor({ state: 'hidden' });

    await window.locator('#btn-command-center').click();
    const commandPalette = window.locator('#command-backdrop');
    await commandPalette.waitFor({ state: 'visible' });
    await assertViewportContained(['#command-palette', '#command-input', '#command-results'], 'Tab and command search');
    await window.locator('#command-input').fill('open focus sessions');
    assert.equal(await window.locator('#command-results .command-result').count(), 1);
    await capture('06-command-center.png');
    await window.locator('#command-input').press('Enter');
    await window.locator('#drawer-panel-focus').waitFor({ state: 'visible' });
    await window.locator('#btn-close-drawer').click();
    await window.locator('#workspace-drawer').waitFor({ state: 'hidden' });
    log('Tab and command search verified');
    log('Core dialogs and browser menu geometry verified');

    const initial = await window.evaluate(() => window.electronAPI.getBrowserState());
    assert.ok(initial.tabs.length >= 1, 'Expected an initial browser tab');

    await window.locator('#btn-new-tab').click();
    log('Creating a second tab');
    const afterNewTab = await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (state) => state.tabs.length >= initial.tabs.length + 1,
    );
    assert.ok(afterNewTab.activeTabId);

    await window.evaluate((url) => window.electronAPI.navigate(url), pageUrl);
    log('Navigating active tab to controlled page');
    const loaded = await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (state) => state.tabs.some((tab) => tab.id === state.activeTabId && tab.title === 'Invicta smoke page' && !tab.isLoading),
    );
    const active = loaded.tabs.find((tab) => tab.id === loaded.activeTabId);
    assert.equal(active.url, pageUrl);
    assert.equal(active.canGoBack, false);
    const normalTabCompatibility = await electronApp.evaluate(async ({ webContents }, targetUrl) => {
      const target = webContents.getAllWebContents().find((contents) => contents.getURL() === targetUrl);
      if (!target) return null;
      return target.executeJavaScript(`({
        userAgent: navigator.userAgent,
        webAssembly: typeof WebAssembly === 'object',
        serviceWorker: 'serviceWorker' in navigator,
        webCrypto: Boolean(globalThis.crypto && globalThis.crypto.subtle),
        webgl: Boolean(document.createElement('canvas').getContext('webgl'))
      })`, true);
    }, pageUrl);
    assert.match(normalTabCompatibility.userAgent, /Chrome\/\d+/);
    assert.doesNotMatch(normalTabCompatibility.userAgent, /Electron|InvictaTill/i);
    assert.equal(normalTabCompatibility.webAssembly, true);
    assert.equal(normalTabCompatibility.serviceWorker, true);
    assert.equal(normalTabCompatibility.webCrypto, true);
    assert.equal(normalTabCompatibility.webgl, true);
    log('Normal tabs expose a Chrome-compatible Chromium identity and modern script APIs');

    const dataPageUrl = 'data:text/html;charset=utf-8,' + encodeURIComponent(
      '<!doctype html><title>Data URL compatibility</title><h1>Data page opened</h1>'
    );
    await window.evaluate((url) => window.electronAPI.navigate(url), dataPageUrl);
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (state) => state.tabs.some((tab) => tab.id === state.activeTabId
        && tab.title === 'Data URL compatibility' && !tab.isLoading),
    );
    await window.evaluate((filePath) => window.electronAPI.navigate(filePath), localPagePath);
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (state) => state.tabs.some((tab) => tab.id === state.activeTabId
        && tab.title === 'Local file compatibility' && !tab.isLoading),
    );
    await window.evaluate((url) => window.electronAPI.navigate(url), pageUrl);
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (state) => state.tabs.some((tab) => tab.id === state.activeTabId
        && tab.title === 'Invicta smoke page' && !tab.isLoading),
    );
    log('Data documents and local file paths open in normal tabs');

    await window.locator('#btn-reading-save').click();
    let readingItems = await poll(
      () => window.evaluate(() => window.electronAPI.getReadingList()),
      (items) => items.length === 1 && items[0].url === pageUrl && items[0].read === false,
    );
    assert.equal(readingItems[0].title, 'Invicta smoke page');
    await window.locator('#btn-reading-list-rail').click();
    await window.locator('#drawer-panel-reading').waitFor({ state: 'visible' });
    assert.equal(await window.locator('#reading-list .reading-item').count(), 1);
    assert.match(await window.locator('#reading-rail-badge').textContent(), /1/);
    await window.locator('#reading-search').fill('no matching saved page');
    await window.locator('#reading-empty').waitFor({ state: 'visible' });
    assert.equal(await window.locator('#reading-list .reading-item').count(), 0);
    await window.locator('#reading-search').fill('Invicta smoke');
    assert.equal(await window.locator('#reading-list .reading-item').count(), 1);
    await capture('08-reading-list.png');

    await window.locator('#reading-list .reading-read-button').click();
    await window.locator('[data-reading-filter="read"]').click();
    await poll(
      () => window.evaluate(() => window.electronAPI.getReadingList()),
      (items) => items.length === 1 && items[0].read === true && items[0].readAt,
    );
    assert.equal(await window.locator('#reading-list .reading-item').count(), 1);
    await window.locator('#reading-list .reading-item-open').click();
    await window.locator('#workspace-drawer').waitFor({ state: 'hidden' });
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (state) => state.activeTabId === active.id && state.tabs.find((tab) => tab.id === active.id)?.url === pageUrl,
    );

    await window.locator('#btn-reading-list-rail').click();
    await window.locator('#drawer-panel-reading').waitFor({ state: 'visible' });
    await window.locator('[data-reading-filter="read"]').click();
    await window.locator('#reading-list .reading-read-button').click();
    await poll(
      () => window.evaluate(() => window.electronAPI.getReadingList()),
      (items) => items.length === 1 && items[0].read === false,
    );
    await window.locator('#btn-close-drawer').click();
    await window.locator('#btn-new-tab').click();
    await window.locator('#ntp-reading-section').waitFor({ state: 'visible' });
    assert.equal(await window.locator('#reading-preview-list .reading-preview-card').count(), 1);
    await capture('08b-continue-reading.png');
    await window.locator('#reading-preview-list .reading-preview-open').click();
    await poll(
      () => window.evaluate(() => window.electronAPI.getReadingList()),
      (items) => items.length === 1 && items[0].read === true,
    );
    const persistedReadingItems = JSON.parse(
      fs.readFileSync(path.join(profileDir, 'invictatill-data.json'), 'utf8'),
    ).reading_list_v1 || [];
    assert.equal(persistedReadingItems.length, 1);
    assert.equal(persistedReadingItems[0].url, pageUrl);
    assert.equal(persistedReadingItems[0].read, true);
    // The Continue Reading card opened pageUrl in the new-tab tab. Close it so
    // later URL-based helpers target the original tab's webContents.
    const previewState = await window.evaluate(() => window.electronAPI.getBrowserState());
    assert.notEqual(previewState.activeTabId, active.id);
    assert.equal(previewState.tabs.find((tab) => tab.id === previewState.activeTabId)?.url, pageUrl);
    await window.evaluate((id) => window.electronAPI.closeTab(id), previewState.activeTabId);
    await window.evaluate((id) => window.electronAPI.switchTab(id), active.id);
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (state) => state.activeTabId === active.id,
    );
    log('Reading List save, search, filters, read state, new-tab preview, and local persistence verified');

    const editorFindUrl = `${pageUrl}editor-find`;
    await window.evaluate((url) => window.electronAPI.navigate(url), editorFindUrl);
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (browserState) => browserState.tabs.some((tab) => tab.id === active.id
        && tab.title === 'Editor shortcut compatibility' && !tab.isLoading),
    );
    const sendFindShortcut = async (targetUrl, selector, frameUrl, nativeMenu = false) => {
      await electronApp.evaluate(async ({ webContents, BrowserWindow }, details) => {
        const target = webContents.getAllWebContents().find((contents) => contents.getURL() === details.url);
        BrowserWindow.getAllWindows().find((candidate) => !candidate.isDestroyed()).focus();
        target.focus();
        const frame = details.frameUrl
          ? target.mainFrame.framesInSubtree.find((candidate) => candidate.url === details.frameUrl)
          : target.mainFrame;
        await frame.executeJavaScript(`document.querySelector(${JSON.stringify(details.selector)}).focus()`, true);
        if (details.frameUrl && !details.nativeMenu) {
          // sendInputEvent targets the main renderer widget, bypassing an
          // out-of-process iframe. CDP routes trusted keys to its focused frame.
          target.debugger.attach('1.3');
          try {
            for (const type of ['keyDown', 'keyUp']) {
              await target.debugger.sendCommand('Input.dispatchKeyEvent', {
                type, key: 'f', code: 'KeyF', windowsVirtualKeyCode: 70, modifiers: 2,
              });
            }
          } finally {
            target.debugger.detach();
          }
        } else {
          // Native input exercises menu accelerators, which CDP bypasses.
          target.sendInputEvent({ type: 'keyDown', keyCode: 'f', modifiers: ['control'] });
          target.sendInputEvent({ type: 'keyUp', keyCode: 'f', modifiers: ['control'] });
        }
      }, { url: targetUrl, selector, frameUrl, nativeMenu });
    };
    await sendFindShortcut(editorFindUrl, '#editor');
    await poll(
      () => electronApp.evaluate(async ({ webContents }, url) => {
        const target = webContents.getAllWebContents().find((contents) => contents.getURL() === url);
        return target.executeJavaScript(`!document.getElementById('editor-find').hidden && document.activeElement.id === 'editor-find'`);
      }, editorFindUrl),
      Boolean,
    );
    assert.equal(await window.locator('#find-bar').isVisible(), false,
      'Browser find intercepted the editor search shortcut from the recording');
    await openBrowserTool('#menu-find');
    await window.locator('#find-bar').waitFor({ state: 'visible' });
    await window.locator('#find-input').fill('Searchable browser text');
    await poll(() => window.locator('#find-results').textContent(), (value) => /1\/2/.test(value));
    await window.locator('#find-input').press('Enter');
    await poll(() => window.locator('#find-results').textContent(), (value) => /2\/2/.test(value));
    await window.locator('#find-input').press('Shift+Enter');
    await poll(() => window.locator('#find-results').textContent(), (value) => /1\/2/.test(value));
    await window.locator('#find-input').fill('missing-search-text');
    await poll(() => window.locator('#find-results').textContent(), (value) => value === 'No results');
    await window.locator('#find-close').click();
    await window.locator('#find-bar').waitFor({ state: 'hidden' });
    await capture('01-editor-find-compatible.png');
    const iframeFindUrl = `${pageUrl}iframe-find`;
    const childFindUrl = `http://localhost:${address.port}/editor-find`;
    await window.evaluate((url) => window.electronAPI.navigate(url), iframeFindUrl);
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (browserState) => browserState.tabs.some((tab) => tab.id === active.id
        && tab.title === 'Embedded editor compatibility' && !tab.isLoading),
    );
    await sendFindShortcut(iframeFindUrl, '#editor', childFindUrl);
    await poll(
      () => electronApp.evaluate(async ({ webContents }, details) => {
        const target = webContents.getAllWebContents().find((contents) => contents.getURL() === details.url);
        const frame = target.mainFrame.framesInSubtree.find((candidate) => candidate.url === details.childUrl);
        return frame.executeJavaScript(`!document.getElementById('editor-find').hidden`);
      }, { url: iframeFindUrl, childUrl: childFindUrl }),
      Boolean,
    );
    assert.equal(await window.locator('#find-bar').isVisible(), false);
    await sendFindShortcut(iframeFindUrl, '#plain-focus', childFindUrl, true);
    await window.locator('#find-bar').waitFor({ state: 'visible' });
    await window.locator('#find-input').fill('Searchable browser text');
    await poll(() => window.locator('#find-results').textContent(), (value) => /1\/2/.test(value));
    await window.locator('#find-close').click();
    await window.locator('#find-bar').waitFor({ state: 'hidden' });
    log('Cross-origin iframe editor shortcuts and ordinary iframe search verified');
    const findSecondary = await window.evaluate((url) => window.electronAPI.newTab(url), editorFindUrl);
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (browserState) => browserState.tabs.some((tab) => tab.id === findSecondary.id
        && tab.title === 'Editor shortcut compatibility' && !tab.isLoading),
    );
    await window.evaluate(async (details) => {
      await window.electronAPI.switchTab(details.primaryId);
      await window.electronAPI.setSplitScreen({ enabled: true, secondaryTabId: details.secondaryId });
    }, { primaryId: active.id, secondaryId: findSecondary.id });
    await sendFindShortcut(editorFindUrl, '#plain-focus');
    await window.locator('#find-bar').waitFor({ state: 'visible' });
    await window.locator('#find-input').fill('Searchable browser text');
    await poll(() => window.locator('#find-results').textContent(), (value) => /1\/2/.test(value));
    await electronApp.evaluate(({ webContents }, url) => {
      const target = webContents.getAllWebContents().find((contents) => contents.getURL() === url);
      target.emit('found-in-page', {}, { requestId: 99999, matches: 99, activeMatchOrdinal: 1, finalUpdate: true });
    }, iframeFindUrl);
    assert.equal(await window.locator('#find-results').textContent(), '1/2',
      'The other split pane overwrote the search results');
    await window.locator('#find-close').click();
    await window.locator('#find-bar').waitFor({ state: 'hidden' });
    await window.evaluate(async (id) => {
      await window.electronAPI.setSplitScreen({ enabled: false });
      await window.electronAPI.closeTab(id);
    }, findSecondary.id);
    log('Search targets the focused split pane and ignores another pane\'s results');
    await window.evaluate((url) => window.electronAPI.navigate(url), pageUrl);
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (browserState) => browserState.tabs.some((tab) => tab.id === active.id
        && tab.title === 'Invicta smoke page' && !tab.isLoading),
    );
    await sendFindShortcut(pageUrl, 'h1');
    await window.locator('#find-bar').waitFor({ state: 'visible' });
    await window.locator('#find-close').click();
    await window.locator('#find-bar').waitFor({ state: 'hidden' });
    log('Ctrl+F respects editor search, ordinary page fallback, and explicit browser-menu search');

    const otherAuthTab = await window.evaluate((url) => window.electronAPI.newTab(url), `${pageUrl}second`);
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (state) => state.tabs.some((tab) => tab.id === otherAuthTab.id && tab.title === 'Second test page' && !tab.isLoading),
    );
    await window.locator(`.tab-select[data-tab-id="${active.id}"]`).click();
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (state) => state.activeTabId === active.id,
    );
    const authContentsId = await electronApp.evaluate(({ webContents }, targetUrl) =>
      webContents.getAllWebContents().find((contents) => contents.getURL() === targetUrl).id,
    pageUrl);
    await window.evaluate((url) => window.electronAPI.navigate(url), `${pageUrl}basic-auth`);
    const authBackdrop = window.locator('#http-auth-modal-backdrop');
    await authBackdrop.waitFor({ state: 'visible' });
    const authGeometry = await window.evaluate(() => {
      const rect = (selector) => {
        const element = document.querySelector(selector);
        const box = element.getBoundingClientRect();
        return {
          left: box.left,
          top: box.top,
          right: box.right,
          bottom: box.bottom,
          width: box.width,
          height: box.height,
          zIndex: getComputedStyle(element).zIndex,
          display: getComputedStyle(element).display,
        };
      };
      return {
        chrome: rect('#browser-chrome'),
        rail: rect('#app-rail'),
        backdrop: rect('#http-auth-modal-backdrop'),
        modal: rect('#http-auth-modal'),
        stage: rect('#browser-stage'),
      };
    });
    assert.ok(authGeometry.chrome.height > 100 && authGeometry.chrome.display !== 'none',
      `Browser chrome was hidden during HTTP auth: ${JSON.stringify(authGeometry)}`);
    assert.ok(authGeometry.rail.width >= 40 && authGeometry.rail.display !== 'none',
      `App rail was hidden during HTTP auth: ${JSON.stringify(authGeometry)}`);
    assert.ok(authGeometry.backdrop.top >= authGeometry.chrome.bottom - 1,
      `Auth backdrop overlapped the top chrome: ${JSON.stringify(authGeometry)}`);
    assert.ok(authGeometry.backdrop.left >= authGeometry.rail.right - 1,
      `Auth backdrop overlapped the app rail: ${JSON.stringify(authGeometry)}`);
    assert.ok(authGeometry.backdrop.top >= authGeometry.stage.top - 1 &&
        authGeometry.backdrop.left >= authGeometry.stage.left - 1 &&
        authGeometry.backdrop.right <= authGeometry.stage.right + 1 &&
        authGeometry.backdrop.bottom <= authGeometry.stage.bottom + 1,
      `Auth backdrop escaped the tab viewport: ${JSON.stringify(authGeometry)}`);
    assert.ok(authGeometry.modal.top >= authGeometry.backdrop.top &&
        authGeometry.modal.left >= authGeometry.backdrop.left &&
        authGeometry.modal.right <= authGeometry.backdrop.right + 1 &&
        authGeometry.modal.bottom <= authGeometry.backdrop.bottom + 1,
      `Auth modal escaped the tab viewport: ${JSON.stringify(authGeometry)}`);
    await capture('01c-http-auth.png');
    await window.locator('#http-auth-username').fill('invicta');
    await window.locator('#http-auth-password').fill('secret');
    assert.equal(await authBackdrop.getAttribute('aria-modal'), 'false',
      'HTTP auth should not trap interaction with browser tabs');
    await window.locator('#http-auth-password').focus();
    await window.keyboard.press('Control+Tab');
    await authBackdrop.waitFor({ state: 'hidden' });
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (state) => state.activeTabId === otherAuthTab.id &&
        state.tabs.some((tab) => tab.id === state.activeTabId && tab.url === `${pageUrl}second`),
    );
    assert.equal(await window.locator('#address-bar').inputValue(), `${pageUrl}second`,
      'Keyboard tab switching left the pending auth URL in the address bar');
    await window.keyboard.press('Control+Shift+Tab');
    await authBackdrop.waitFor({ state: 'visible' });
    assert.equal(await window.locator('#http-auth-username').inputValue(), 'invicta',
      'Keyboard tab switching lost the pending auth username');
    assert.equal(await window.locator('#http-auth-password').inputValue(), 'secret',
      'Keyboard tab switching lost the pending auth password');

    const readAuthSplitGeometry = async () => {
      const [backdrop, surfaces, renderer] = await Promise.all([
        authBackdrop.evaluate((element) => {
          const bounds = element.getBoundingClientRect();
          return { x: bounds.left, y: bounds.top, width: bounds.width, height: bounds.height, right: bounds.right };
        }),
        electronApp.evaluate(({ BrowserWindow }, details) => {
          const shell = BrowserWindow.getAllWindows().find((candidate) => !candidate.isDestroyed());
          const views = shell.contentView.children.filter((candidate) => candidate.webContents);
          const primary = views.find((view) => view.webContents.id === details.primaryId);
          const secondary = views.find((view) => view.webContents.getURL() === details.secondaryUrl);
          const surface = (view) => view ? { visible: view.getVisible(), ...view.getBounds() } : null;
          return {
            primary: surface(primary), secondary: surface(secondary),
            nativeContentBounds: shell.getContentBounds(),
            nativeContentSize: shell.getContentSize(),
            nativeContentViewBounds: shell.contentView.getBounds(),
            maximized: shell.isMaximized(),
          };
        }, { primaryId: authContentsId, secondaryUrl: `${pageUrl}second` }),
        window.evaluate(() => ({
          width: innerWidth, height: innerHeight,
          clientWidth: document.documentElement.clientWidth,
          clientHeight: document.documentElement.clientHeight,
          devicePixelRatio,
          authWidth: getComputedStyle(document.getElementById('http-auth-modal-backdrop'))
            .getPropertyValue('--http-auth-width').trim(),
        })),
      ]);
      return { backdrop, ...surfaces, renderer };
    };
    const authSplitGeometryMatches = (geometry) => geometry.primary && geometry.secondary &&
      !geometry.primary.visible && geometry.secondary.visible &&
      ['x', 'y', 'width', 'height'].every((key) => Math.abs(geometry.backdrop[key] - geometry.primary[key]) <= 1) &&
      geometry.secondary.x >= geometry.backdrop.right - 1;
    await openBrowserTool('#btn-split-screen');
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (state) => state.splitScreen && state.secondaryTabId === otherAuthTab.id,
    );
    const splitAuthGeometry = await poll(readAuthSplitGeometry, authSplitGeometryMatches);
    assert.ok(splitAuthGeometry.backdrop.width < authGeometry.backdrop.width,
      `Auth prompt did not stay within the primary split pane: ${JSON.stringify(splitAuthGeometry)}`);
    await capture('01d-http-auth-split.png');
    await window.locator('#btn-menu').click();
    await browserMenu.waitFor({ state: 'visible' });
    const menuLeft = await browserMenu.evaluate((element) => element.getBoundingClientRect().left);
    const menuAuthGeometry = await poll(readAuthSplitGeometry, (geometry) =>
      authSplitGeometryMatches(geometry) && geometry.backdrop.width < splitAuthGeometry.backdrop.width &&
      geometry.secondary.x + geometry.secondary.width <= menuLeft);
    assert.ok(menuAuthGeometry.secondary.x >= menuAuthGeometry.backdrop.right - 1,
      `Auth prompt overlapped the secondary split pane with the menu open: ${JSON.stringify(menuAuthGeometry)}`);
    await capture('01e-http-auth-split-menu.png');
    await window.keyboard.press('Escape');
    await browserMenu.waitFor({ state: 'hidden' });
    await openBrowserTool('#btn-split-screen');
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (state) => !state.splitScreen,
    );
    await window.locator(`.tab-select[data-tab-id="${otherAuthTab.id}"]`).click();
    await authBackdrop.waitFor({ state: 'hidden' });
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (state) => state.activeTabId === otherAuthTab.id,
    );
    const otherTabSurface = await electronApp.evaluate(async ({ BrowserWindow }, targetUrl) => {
      const shell = BrowserWindow.getAllWindows().find((candidate) => !candidate.isDestroyed());
      const view = shell.contentView.children.find((candidate) => candidate.webContents &&
        candidate.webContents.getURL() === targetUrl);
      if (!view) return null;
      const contents = view.webContents;
      const point = await contents.executeJavaScript(`(() => {
        const bounds = document.getElementById('tab-usability').getBoundingClientRect();
        return { x: Math.round((bounds.left + bounds.right) / 2), y: Math.round((bounds.top + bounds.bottom) / 2) };
      })()`);
      const click = { ...point, button: 'left', clickCount: 1 };
      contents.sendInputEvent({ type: 'mouseDown', ...click });
      contents.sendInputEvent({ type: 'mouseUp', ...click });
      return { visible: view.getVisible(), bounds: view.getBounds() };
    }, `${pageUrl}second`);
    assert.ok(otherTabSurface && otherTabSurface.visible &&
      otherTabSurface.bounds.width > 0 && otherTabSurface.bounds.height > 0,
      `Other tab's native page remained hidden during HTTP auth: ${JSON.stringify(otherTabSurface)}`);
    await poll(
      () => electronApp.evaluate(async ({ webContents }, targetUrl) => {
        const target = webContents.getAllWebContents().find((contents) => contents.getURL() === targetUrl);
        return target ? target.executeJavaScript('document.getElementById("tab-usability").textContent') : '';
      }, `${pageUrl}second`),
      (value) => value === 'Other tab remains usable',
    );
    await capture('01f-auth-other-tab.png');
    const closingAuthTab = await window.evaluate((url) => window.electronAPI.newTab(url), `${pageUrl}basic-auth-close`);
    await authBackdrop.waitFor({ state: 'visible' });
    await poll(
      () => window.locator('#http-auth-realm').textContent(),
      (value) => value.includes('Invicta Close'),
    );
    await window.locator('#http-auth-username').fill('separate-user');
    await window.locator('#http-auth-password').fill('separate-password');
    await window.locator(`.tab-select[data-tab-id="${otherAuthTab.id}"]`).click();
    await authBackdrop.waitFor({ state: 'hidden' });
    await window.locator(`.tab-select[data-tab-id="${active.id}"]`).click();
    await authBackdrop.waitFor({ state: 'visible' });
    assert.match(await window.locator('#http-auth-realm').textContent(), /Invicta Smoke/,
      'A simultaneous auth request replaced the original tab prompt');
    assert.equal(await window.locator('#http-auth-username').inputValue(), 'invicta',
      'Switching tabs lost the pending auth username');
    assert.equal(await window.locator('#http-auth-password').inputValue(), 'secret',
      'Switching tabs lost the pending auth password');
    await window.locator(`.tab-item[data-tab-id="${closingAuthTab.id}"] .tab-close-button`).click();
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (state) => !state.tabs.some((tab) => tab.id === closingAuthTab.id),
    );
    assert.equal(await authBackdrop.isVisible(), true,
      'Closing another auth tab hid the active tab prompt');
    assert.equal(await window.locator('#http-auth-password').inputValue(), 'secret',
      'Closing another auth tab changed the active auth draft');
    await window.locator('#http-auth-form').evaluate((form) => form.requestSubmit());
    await authBackdrop.waitFor({ state: 'hidden' });
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (state) => state.tabs.some((tab) => tab.id === state.activeTabId && tab.title === 'Basic Auth OK' && !tab.isLoading),
    );
    const httpPasswordPrompt = window.locator('#password-save-popout');
    await httpPasswordPrompt.waitFor({ state: 'visible', timeout: 5000 });
    assert.match(await httpPasswordPrompt.textContent(), /127\.0\.0\.1/);
    await window.locator('#btn-confirm-password-save').click();
    await httpPasswordPrompt.waitFor({ state: 'hidden' });
    await window.evaluate((url) => window.electronAPI.navigate(url), pageUrl);
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (state) => state.tabs.some((tab) => tab.id === state.activeTabId && tab.title === 'Invicta smoke page' && !tab.isLoading),
    );
    await electronApp.evaluate(async ({ webContents }, targetUrl) => {
      const target = webContents.getAllWebContents().find((contents) => contents.getURL() === targetUrl);
      if (target) await target.session.clearAuthCache();
    }, pageUrl);
    await window.evaluate((url) => window.electronAPI.navigate(url), `${pageUrl}basic-auth`);
    await authBackdrop.waitFor({ state: 'visible' });
    assert.equal(await window.locator('#http-auth-username').inputValue(), 'invicta');
    await window.locator('#http-auth-saved').waitFor({ state: 'visible' });
    await window.locator('#http-auth-form').evaluate((form) => form.requestSubmit());
    await authBackdrop.waitFor({ state: 'hidden' });
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (state) => state.tabs.some((tab) => tab.id === state.activeTabId && tab.title === 'Basic Auth OK' && !tab.isLoading),
    );
    await window.evaluate((url) => window.electronAPI.navigate(url), pageUrl);
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (state) => state.tabs.some((tab) => tab.id === state.activeTabId && tab.title === 'Invicta smoke page' && !tab.isLoading),
    );
    await window.evaluate((id) => window.electronAPI.closeTab(id), otherAuthTab.id);
    const cancelledAuthTab = await window.evaluate((url) => window.electronAPI.newTab(url), `${pageUrl}basic-auth-close`);
    await authBackdrop.waitFor({ state: 'visible' });
    await window.locator('#btn-http-auth-cancel').click();
    await authBackdrop.waitFor({ state: 'hidden' });
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (state) => state.tabs.some((tab) => tab.id === cancelledAuthTab.id && !tab.isLoading),
    );
    // Give a rejected credential retry time to reopen the prompt if cancellation is incorrect.
    await window.waitForTimeout(350);
    assert.equal(await authBackdrop.isHidden(), true, 'Cancel retried authentication and reopened the prompt');
    await window.locator(`.tab-item[data-tab-id="${cancelledAuthTab.id}"] .tab-close-button`).click();
    await window.locator(`.tab-select[data-tab-id="${active.id}"]`).click();
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (state) => state.activeTabId === active.id && !state.tabs.some((tab) => tab.id === cancelledAuthTab.id),
    );
    log('HTTP Basic Auth tab switching, draft preservation, cancellation, secure saving, and vault reuse verified');

    const defaultLastTabId = loaded.activeTabId;
    const initialWorkState = await window.evaluate(() => window.electronAPI.setActiveWorkspace('work'));
    const firstWorkTabId = initialWorkState.activeTabId;
    const workMiddle = await window.evaluate((url) => window.electronAPI.newTab(url), pageUrl);
    const workLast = await window.evaluate((url) => window.electronAPI.newTab(url), `${pageUrl}second`);
    assert.notEqual(workMiddle.id, firstWorkTabId);
    assert.notEqual(workLast.id, workMiddle.id);
    await window.evaluate((id) => window.electronAPI.switchTab(id), workMiddle.id);
    const returnedDefault = await window.evaluate(() => window.electronAPI.setActiveWorkspace('default'));
    assert.equal(returnedDefault.activeTabId, defaultLastTabId, 'Default workspace did not restore its last tab');
    const returnedWork = await window.evaluate(() => window.electronAPI.setActiveWorkspace('work'));
    assert.equal(returnedWork.activeTabId, workMiddle.id, 'Work workspace opened its first tab instead of its last active tab');
    const allTabs = await window.evaluate(() => window.electronAPI.getAllTabs());
    assert.ok(allTabs.some((tab) => tab.id === workMiddle.id && tab.workspaceId === 'work'));
    const pinnedWork = await window.evaluate((id) => window.electronAPI.setTabPinned(id, true), workMiddle.id);
    assert.equal(pinnedWork.tabs[0].id, workMiddle.id);
    assert.equal(pinnedWork.tabs[0].pinned, true);
    await window.evaluate((id) => window.electronAPI.setTabPinned(id, false), workMiddle.id);
    await window.evaluate(() => window.electronAPI.setActiveWorkspace('default'));
    await window.evaluate((id) => window.electronAPI.switchTab(id), defaultLastTabId);
    await window.evaluate(() => window.electronAPI.getBrowserState()).then((browserState) => {
      assert.equal(browserState.activeWorkspaceId, 'default');
      assert.equal(browserState.activeTabId, defaultLastTabId);
    });
    log('Per-workspace last-active tab restoration and pinned tabs verified');

    const sidebarPanel = window.locator('#sidebar-panel');
    const readSidebarPanel = (id) => window.evaluate((panelId) => window.electronAPI.getSidebarPanelState(panelId), id);
    const waitForSidebarPage = (id, url) => poll(() => readSidebarPanel(id), (panelState) =>
      panelState?.visible && panelState.status === 'ready' && panelState.url === url);
    const closeSidebar = async (id) => {
      await window.locator('#btn-close-sidebar').click();
      await sidebarPanel.waitFor({ state: 'hidden' });
      await poll(() => readSidebarPanel(id), (panelState) => !panelState.visible);
    };
    const whatsappUrl = `${pageUrl}whatsapp-test`;
    const tabsBeforeWhatsapp = await window.evaluate(() => window.electronAPI.getAllTabs());
    await window.locator('#btn-whatsapp').click();
    await sidebarPanel.waitFor({ state: 'visible', timeout: 5000 });
    assert.equal(await window.locator('#btn-whatsapp').getAttribute('aria-expanded'), 'true');
    assert.equal(await window.locator('#btn-whatsapp').evaluate((button) => button.classList.contains('active')), true);
    const whatsappState = await waitForSidebarPage('whatsapp', whatsappUrl);
    assert.equal(whatsappState.persistent, true);
    assert.ok(whatsappState.bounds.width >= 500 && whatsappState.bounds.height >= 300,
      `WhatsApp view bounds are too small: ${JSON.stringify(whatsappState.bounds)}`);
    const whatsappIdentity = await electronApp.evaluate(async ({ webContents }, targetUrl) => {
      const target = webContents.getAllWebContents().find((contents) => contents.getURL() === targetUrl);
      if (!target) return null;
      return {
        id: target.id,
        userAgent: await target.executeJavaScript('navigator.userAgent', true),
      };
    }, whatsappUrl);
    assert.ok(whatsappIdentity, 'Dedicated WhatsApp surface was not created');
    assert.match(whatsappIdentity.userAgent, /Chrome\/\d+/);
    assert.doesNotMatch(whatsappIdentity.userAgent, /Electron|InvictaTill/i);
    assert.match(whatsappRequestUserAgent, /Chrome\/\d+/);
    assert.doesNotMatch(whatsappRequestUserAgent, /Electron|InvictaTill/i);
    const tabsWithWhatsappPanel = await window.evaluate(() => window.electronAPI.getAllTabs());
    assert.equal(tabsWithWhatsappPanel.length, tabsBeforeWhatsapp.length,
      'Opening the WhatsApp panel unexpectedly created a normal browser tab');
    const whatsappGeometry = await window.evaluate(() => {
      const rect = (selector) => {
        const bounds = document.querySelector(selector).getBoundingClientRect();
        return { left: bounds.left, right: bounds.right, top: bounds.top, bottom: bounds.bottom, width: bounds.width, height: bounds.height };
      };
      return {
        viewport: { width: window.innerWidth, height: window.innerHeight },
        rail: rect('#app-rail'),
        panel: rect('#sidebar-panel'),
        host: rect('#sidebar-panel-view-host'),
        resizeHandle: rect('#sidebar-resize-handle'),
        stage: rect('#browser-stage'),
      };
    });
    assert.ok(Math.abs(whatsappGeometry.panel.left - whatsappGeometry.rail.right) <= 1,
      `WhatsApp panel is detached from its rail: ${JSON.stringify(whatsappGeometry)}`);
    const sidebarContentRight = whatsappGeometry.resizeHandle.width > 0
      ? whatsappGeometry.resizeHandle.left : whatsappGeometry.panel.right;
    assert.ok(whatsappGeometry.host.top > whatsappGeometry.panel.top
      && Math.abs(whatsappGeometry.host.left - whatsappGeometry.panel.left) <= 1
      && Math.abs(whatsappGeometry.host.right - sidebarContentRight) <= 2,
      `WhatsApp host does not fill its panel: ${JSON.stringify(whatsappGeometry)}`);
    if (whatsappGeometry.viewport.width > 1100) {
      assert.ok(whatsappGeometry.stage.left >= whatsappGeometry.panel.right - 1,
        `Browser page did not make room for WhatsApp: ${JSON.stringify(whatsappGeometry)}`);
    }
    await capture('01c-whatsapp-panel.png');

    await window.evaluate(() => window.electronAPI.setActiveWorkspace('work'));
    const whatsappAcrossWorkspace = await electronApp.evaluate(async ({ webContents }, targetUrl) => {
      const target = webContents.getAllWebContents().find((contents) => contents.getURL() === targetUrl);
      return target ? { id: target.id, userAgent: await target.executeJavaScript('navigator.userAgent', true) } : null;
    }, whatsappUrl);
    assert.equal(whatsappAcrossWorkspace.id, whatsappIdentity.id,
      'Workspace switching recreated the WhatsApp session');
    assert.equal((await readSidebarPanel('whatsapp')).visible, true);
    await window.evaluate(() => window.electronAPI.setActiveWorkspace('default'));
    await window.evaluate((id) => window.electronAPI.switchTab(id), defaultLastTabId);
    await closeSidebar('whatsapp');
    await window.locator('#btn-whatsapp').click();
    await sidebarPanel.waitFor({ state: 'visible' });
    await window.locator('#btn-sidebar-open-tab').click();
    await sidebarPanel.waitFor({ state: 'hidden' });
    const whatsappFullTabState = await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (browserState) => browserState.tabs.find((tab) => tab.id === browserState.activeTabId && tab.url === whatsappUrl),
    );
    const whatsappFullTab = whatsappFullTabState.tabs.find((tab) => tab.id === whatsappFullTabState.activeTabId);
    const whatsappFullTabIdentity = await electronApp.evaluate(async ({ webContents }, targetUrl) => {
      const target = webContents.getAllWebContents()
        .filter((contents) => contents.getURL() === targetUrl)
        .sort((left, right) => right.id - left.id)[0];
      return target ? target.executeJavaScript('navigator.userAgent', true) : null;
    }, whatsappUrl);
    assert.match(whatsappFullTabIdentity, /Chrome\/\d+/);
    assert.doesNotMatch(whatsappFullTabIdentity, /Electron|InvictaTill/i);
    await window.evaluate((id) => window.electronAPI.closeTab(id), whatsappFullTab.id);
    await window.evaluate((id) => window.electronAPI.switchTab(id), defaultLastTabId);
    log('Opera-style persistent WhatsApp panel and supported full-tab browser identity verified');

    const loginUrl = `${pageUrl}login-test`;
    const loginUsername = 'workspace.user@example.test';
    const firstPassword = 'Invicta-workspace-secret-1!';
    const updatedPassword = 'Invicta-workspace-secret-2!';
    await window.evaluate((url) => window.electronAPI.navigate(url), loginUrl);
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (browserState) => browserState.tabs.some((tab) => tab.id === browserState.activeTabId
        && tab.url === loginUrl && tab.title === 'Credential test page' && !tab.isLoading),
    );
    await electronApp.evaluate(async ({ webContents }, details) => {
      const target = webContents.getAllWebContents().find((contents) => contents.getURL() === details.url);
      if (!target) throw new Error('Credential test page was not found');
      return target.executeJavaScript(`(() => {
        document.getElementById('login-user').value = ${JSON.stringify(details.username)};
        document.getElementById('login-password').value = ${JSON.stringify(details.password)};
        document.getElementById('login-test-form').requestSubmit();
        return true;
      })()`, true);
    }, { url: loginUrl, username: loginUsername, password: firstPassword });
    const passwordPrompt = window.locator('#password-save-popout');
    await passwordPrompt.waitFor({ state: 'visible', timeout: 5000 });
    assert.equal((await window.locator('#password-save-title').textContent()).trim(), 'Save password?');
    assert.match(await passwordPrompt.textContent(), /Available for autofill in every normal workspace/);
    assert.match(await window.locator('#password-save-domain').textContent(), /127\.0\.0\.1/);
    assert.equal((await window.locator('#password-save-username').textContent()).trim(), loginUsername);
    assert.doesNotMatch(await passwordPrompt.textContent(), /Invicta-workspace-secret/,
      'Password secret leaked into the shell prompt');
    await assertViewportContained(['#password-save-popout'], 'Password save prompt');
    await capture('01d-password-save-prompt.png');
    await window.locator('#btn-confirm-password-save').click();
    await passwordPrompt.waitFor({ state: 'hidden' });
    const credentialDomain = `127.0.0.1:${address.port}`;
    const savedCredentials = await poll(
      () => window.evaluate(() => window.electronAPI.getSavedPasswords()),
      (items) => items.some((item) => item.domain === credentialDomain && item.username === loginUsername),
    );
    assert.ok(savedCredentials.every((item) => !Object.hasOwn(item, 'password')),
      'Vault metadata exposed a plaintext password to the browser shell');

    await window.evaluate(() => window.electronAPI.setActiveWorkspace('work'));
    const workLoginTab = await window.evaluate((url) => window.electronAPI.newTab(url), loginUrl);
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (browserState) => browserState.activeTabId === workLoginTab.id
        && browserState.tabs.some((tab) => tab.id === workLoginTab.id && !tab.isLoading),
    );
    const autofilled = await poll(
      () => electronApp.evaluate(async ({ webContents }, targetUrl) => {
        const target = webContents.getAllWebContents()
          .filter((contents) => contents.getURL() === targetUrl)
          .sort((left, right) => right.id - left.id)[0];
        if (!target) return null;
        return target.executeJavaScript(`({
          username: document.getElementById('login-user').value,
          password: document.getElementById('login-password').value
        })`, true);
      }, loginUrl),
      (values) => values && values.username === loginUsername && values.password === firstPassword,
    );
    assert.deepEqual(autofilled, { username: loginUsername, password: firstPassword });

    await electronApp.evaluate(async ({ webContents }, details) => {
      const target = webContents.getAllWebContents()
        .filter((contents) => contents.getURL() === details.url)
        .sort((left, right) => right.id - left.id)[0];
      if (!target) throw new Error('Work credential page was not found');
      return target.executeJavaScript(`(() => {
        document.getElementById('login-password').value = ${JSON.stringify(details.password)};
        document.getElementById('login-test-form').requestSubmit();
        return true;
      })()`, true);
    }, { url: loginUrl, password: updatedPassword });
    await passwordPrompt.waitFor({ state: 'visible', timeout: 5000 });
    assert.equal((await window.locator('#password-save-title').textContent()).trim(), 'Update password?');
    await window.locator('#btn-confirm-password-save').click();
    await passwordPrompt.waitFor({ state: 'hidden' });
    await window.evaluate(() => window.electronAPI.reload(true));
    const updatedAutofill = await poll(
      () => electronApp.evaluate(async ({ webContents }, targetUrl) => {
        const target = webContents.getAllWebContents()
          .filter((contents) => contents.getURL() === targetUrl)
          .sort((left, right) => right.id - left.id)[0];
        if (!target) return null;
        return target.executeJavaScript(`({
          username: document.getElementById('login-user') && document.getElementById('login-user').value,
          password: document.getElementById('login-password') && document.getElementById('login-password').value
        })`, true).catch(() => null);
      }, loginUrl),
      (values) => values && values.username === loginUsername && values.password === updatedPassword,
    );
    assert.deepEqual(updatedAutofill, { username: loginUsername, password: updatedPassword });
    const popupLoginUrl = `${pageUrl}popup-login`;
    await electronApp.evaluate(async ({ webContents }, details) => {
      const target = webContents.getAllWebContents()
        .filter((contents) => contents.getURL() === details.sourceUrl)
        .sort((left, right) => right.id - left.id)[0];
      if (!target) throw new Error('Popup source page was not found');
      await target.executeJavaScript(
        `window.open(${JSON.stringify(details.popupUrl)}, 'invicta-auth-popup', 'width=520,height=620'); true`,
        true
      );
    }, { sourceUrl: loginUrl, popupUrl: popupLoginUrl });
    const popupAutofill = await poll(
      () => electronApp.evaluate(async ({ webContents }, targetUrl) => {
        const target = webContents.getAllWebContents().find((contents) => contents.getURL() === targetUrl);
        if (!target) return null;
        return target.executeJavaScript(`({
          userAgent: navigator.userAgent,
          username: document.getElementById('popup-user') && document.getElementById('popup-user').value,
          password: document.getElementById('popup-password') && document.getElementById('popup-password').value
        })`, true).catch(() => null);
      }, popupLoginUrl),
      (values) => values && values.username === loginUsername && values.password === updatedPassword,
    );
    assert.match(popupAutofill.userAgent, /Chrome\/\d+/);
    assert.doesNotMatch(popupAutofill.userAgent, /Electron|InvictaTill/i);
    await electronApp.evaluate(({ webContents }, targetUrl) => {
      const target = webContents.getAllWebContents().find((contents) => contents.getURL() === targetUrl);
      if (target) target.close();
    }, popupLoginUrl);
    log('Encrypted save, update, cross-workspace autofill, and popup login autofill verified');

    await window.evaluate(() => window.electronAPI.setActiveWorkspace('default'));
    await window.evaluate((id) => window.electronAPI.switchTab(id), defaultLastTabId);
    await window.evaluate((url) => window.electronAPI.navigate(url), pageUrl);
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (browserState) => browserState.activeWorkspaceId === 'default'
        && browserState.activeTabId === defaultLastTabId
        && browserState.tabs.some((tab) => tab.id === defaultLastTabId && tab.url === pageUrl && !tab.isLoading),
    );

    const longHistoryUrl = `${pageUrl}visual-validation?flow=signin&continue=${'workspace-browser-'.repeat(35)}`;
    await window.evaluate((url) => window.electronAPI.navigate(url), longHistoryUrl);
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (browserState) => browserState.tabs.some((tab) => tab.id === browserState.activeTabId
        && /Visual validation page/.test(tab.title) && !tab.isLoading),
    );
    await window.evaluate((url) => window.electronAPI.navigate(url), pageUrl);
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (browserState) => browserState.tabs.some((tab) => tab.id === browserState.activeTabId
        && tab.url === pageUrl && !tab.isLoading),
    );
    await window.evaluate(() => window.electronAPI.newTab());
    await window.locator('#ntp-search').fill('visual validation');
    const ntpSuggestion = window.locator('#ntp-suggestions .suggestion-item').first();
    await ntpSuggestion.waitFor({ state: 'visible' });
    const suggestionLayout = await window.evaluate(() => {
      const menu = document.getElementById('ntp-suggestions').getBoundingClientRect();
      const form = document.getElementById('ntp-search-form').getBoundingClientRect();
      const item = document.querySelector('#ntp-suggestions .suggestion-item').getBoundingClientRect();
      const title = document.querySelector('#ntp-suggestions .suggestion-title');
      const url = document.querySelector('#ntp-suggestions .suggestion-url');
      return {
        position: getComputedStyle(document.getElementById('ntp-suggestions')).position,
        menu: { left: menu.left, right: menu.right, width: menu.width },
        form: { left: form.left, right: form.right, width: form.width },
        item: { left: item.left, right: item.right, width: item.width },
        titleOverflow: getComputedStyle(title).textOverflow,
        titleWhiteSpace: getComputedStyle(title).whiteSpace,
        urlOverflow: getComputedStyle(url).textOverflow,
        documentWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
      };
    });
    assert.equal(suggestionLayout.position, 'absolute');
    assert.ok(Math.abs(suggestionLayout.menu.left - suggestionLayout.form.left) <= 1
      && Math.abs(suggestionLayout.menu.right - suggestionLayout.form.right) <= 1,
    `Suggestion menu escaped its search field: ${JSON.stringify(suggestionLayout)}`);
    assert.ok(suggestionLayout.item.right <= suggestionLayout.menu.right,
      `Suggestion item overflowed its menu: ${JSON.stringify(suggestionLayout)}`);
    assert.equal(suggestionLayout.titleOverflow, 'ellipsis');
    assert.equal(suggestionLayout.titleWhiteSpace, 'nowrap');
    assert.equal(suggestionLayout.urlOverflow, 'ellipsis');
    assert.ok(suggestionLayout.documentWidth <= suggestionLayout.viewportWidth + 1,
      `Suggestion menu caused horizontal page overflow: ${JSON.stringify(suggestionLayout)}`);
    await capture('02-long-suggestions.png');
    await window.evaluate((id) => window.electronAPI.switchTab(id), active.id);
    await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (browserState) => browserState.activeTabId === active.id && !browserState.tabs.find((tab) => tab.id === active.id).isLoading,
    );
    log('Long suggestion containment verified');

    await electronApp.evaluate(async ({ webContents }, targetUrl) => {
      const target = webContents.getAllWebContents().find((contents) => contents.getURL() === targetUrl);
      if (!target) throw new Error('Download test page was not found');
      return target.executeJavaScript("document.getElementById('download-test').click(); true", true);
    }, pageUrl);
    await window.locator('#download-popout').waitFor({ state: 'visible', timeout: 5000 });
    assert.match(await window.locator('#download-popout').textContent(), /invicta-download-test\.txt/);
    await assertViewportContained(['#download-popout'], 'Download flyout');
    const downloadFlyoutGeometry = await window.evaluate(() => {
      const popout = document.getElementById('download-popout').getBoundingClientRect();
      const chrome = document.querySelector('.browser-chrome').getBoundingClientRect();
      const notification = document.querySelector('.notification');
      const toast = notification ? notification.getBoundingClientRect() : null;
      return {
        viewportWidth: window.innerWidth,
        popout: { left: popout.left, top: popout.top, right: popout.right, width: popout.width },
        chromeBottom: chrome.bottom,
        toast: toast && toast.height ? { left: toast.left, right: toast.right } : null,
      };
    });
    assert.ok(downloadFlyoutGeometry.popout.top >= downloadFlyoutGeometry.chromeBottom - 1,
      `Download flyout overlaps browser chrome: ${JSON.stringify(downloadFlyoutGeometry)}`);
    assert.ok(downloadFlyoutGeometry.popout.width >= 390,
      `Download flyout is too narrow for file actions: ${JSON.stringify(downloadFlyoutGeometry)}`);
    if (downloadFlyoutGeometry.viewportWidth >= 900 && downloadFlyoutGeometry.toast) {
      assert.ok(downloadFlyoutGeometry.toast.right <= downloadFlyoutGeometry.popout.left - 8,
        `Notification obscures download flyout: ${JSON.stringify(downloadFlyoutGeometry)}`);
    }
    await poll(
      () => window.evaluate(() => window.electronAPI.getDownloads()),
      (items) => items.some((item) => item.filename === 'invicta-download-test.txt'
        && ['progressing', 'paused'].includes(item.state)),
      5000,
    );
    await capture('02a-download-popout.png');
    await window.locator('#btn-close-download-popout').click();
    await window.locator('#download-popout').waitFor({ state: 'hidden' });
    const completedDownload = await poll(
      () => window.evaluate(() => window.electronAPI.getDownloads()),
      (items) => items.find((item) => item.filename === 'invicta-download-test.txt'
        && item.state === 'completed'),
      10000,
    );
    assert.ok(completedDownload.some((item) => item.filename === 'invicta-download-test.txt'
      && item.state === 'completed'));
    assert.equal(await window.locator('#download-popout').isHidden(), true,
      'Download box reopened after it was dismissed');
    log('Dismissible background download box verified');

    log('Requesting a real display-media stream from the active page');
    const displayMediaResult = electronApp.evaluate(async ({ webContents }, targetUrl) => {
      const target = webContents.getAllWebContents().find((contents) => contents.getURL() === targetUrl);
      if (!target) return { success: false, error: 'Target web contents not found' };
      return target.executeJavaScript(`(async () => {
        try {
          window.__invictaTestDisplayStream = await navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: true
          });
          const videoTrack = window.__invictaTestDisplayStream.getVideoTracks()[0];
          return {
            success: Boolean(videoTrack),
            videoTracks: window.__invictaTestDisplayStream.getVideoTracks().length,
            audioTracks: window.__invictaTestDisplayStream.getAudioTracks().length,
            readyState: videoTrack ? videoTrack.readyState : null
          };
        } catch (error) {
          return { success: false, error: String(error && (error.stack || error.message) || error) };
        }
      })()`, true);
    }, pageUrl).catch((error) => ({ success: false, error: error.stack || String(error) }));

    const picker = window.locator('#screen-picker-modal-backdrop');
    const requestOutcome = await Promise.race([
      picker.waitFor({ state: 'visible', timeout: 15_000 }).then(
        () => ({ pickerVisible: true }),
        (error) => ({ pickerVisible: false, waitError: error.message }),
      ),
      displayMediaResult.then((result) => ({ pickerVisible: false, result })),
    ]);
    assert.equal(requestOutcome.pickerVisible, true,
      `Display-media picker did not open: ${JSON.stringify(requestOutcome)}`);
    assert.match(await window.locator('#screen-picker-origin').textContent(), /127\.0\.0\.1/);
    const pickerLayout = await window.evaluate(() => {
      const rect = (selector) => {
        const bounds = document.querySelector(selector).getBoundingClientRect();
        return { left: bounds.left, right: bounds.right, top: bounds.top, bottom: bounds.bottom, width: bounds.width, height: bounds.height };
      };
      const modal = document.getElementById('screen-picker-modal');
      return {
        viewport: { width: window.innerWidth, height: window.innerHeight },
        modal: rect('#screen-picker-modal'),
        header: rect('.screen-picker-header'),
        tabs: rect('#screen-picker-tabs'),
        content: rect('.screen-picker-content'),
        list: rect('#screen-picker-list-pane'),
        preview: rect('#screen-picker-preview-pane'),
        footer: rect('.screen-picker-footer'),
        modalScrollWidth: modal.scrollWidth,
        modalClientWidth: modal.clientWidth,
      };
    });
    assert.ok(pickerLayout.modal.width >= 760 && pickerLayout.modal.right <= pickerLayout.viewport.width,
      `Screen picker modal width is invalid: ${JSON.stringify(pickerLayout)}`);
    assert.ok(pickerLayout.list.width >= 270 && pickerLayout.preview.width >= 340,
      `Screen picker panes collapsed: ${JSON.stringify(pickerLayout)}`);
    assert.ok(Math.abs(pickerLayout.list.right - pickerLayout.preview.left) <= 2,
      `Screen picker panes do not meet: ${JSON.stringify(pickerLayout)}`);
    assert.ok(pickerLayout.footer.top >= pickerLayout.content.bottom - 1,
      `Screen picker footer overlaps content: ${JSON.stringify(pickerLayout)}`);
    assert.ok(pickerLayout.modalScrollWidth <= pickerLayout.modalClientWidth + 1,
      `Screen picker has horizontal overflow: ${JSON.stringify(pickerLayout)}`);
    await window.locator('.screen-picker-tab-btn[data-target="windows"]').click();
    assert.equal(await window.locator('.screen-picker-tab-btn[data-target="windows"]').getAttribute('aria-selected'), 'true');
    await window.waitForFunction(() => !/Finding available/.test(document.getElementById('screen-picker-list-pane').textContent));
    await window.locator('.screen-picker-tab-btn[data-target="screens"]').click();
    assert.equal(await window.locator('.screen-picker-tab-btn[data-target="screens"]').getAttribute('aria-selected'), 'true');
    await window.waitForFunction(() => !/Finding available/.test(document.getElementById('screen-picker-list-pane').textContent));
    await window.locator('.screen-picker-tab-btn[data-target="tabs"]').click();
    const pageSource = window.locator('#screen-picker-list-pane .screen-picker-item')
      .filter({ hasText: 'Invicta smoke page' })
      .first();
    await pageSource.click();
    assert.equal(await window.locator('#btn-submit-screen-picker').isEnabled(), true);
    await capture('03-screen-picker.png');
    await window.locator('#btn-submit-screen-picker').click();
    const stream = await displayMediaResult;
    assert.deepEqual(
      {
        success: stream.success,
        videoTracks: stream.videoTracks,
        readyState: stream.readyState,
      },
      { success: true, videoTracks: 1, readyState: 'live' },
      stream.error || 'Display-media stream did not become live',
    );
    await electronApp.evaluate(async ({ webContents }, targetUrl) => {
      const target = webContents.getAllWebContents().find((contents) => contents.getURL() === targetUrl);
      if (!target) return;
      await target.executeJavaScript(`(() => {
        if (window.__invictaTestDisplayStream) {
          window.__invictaTestDisplayStream.getTracks().forEach((track) => track.stop());
          window.__invictaTestDisplayStream = null;
        }
      })()`);
    }, pageUrl);
    await picker.waitFor({ state: 'hidden' });
    log('Display-media tab capture verified');

    const cancelledDisplayRequest = electronApp.evaluate(async ({ webContents }, targetUrl) => {
      const target = webContents.getAllWebContents().find((contents) => contents.getURL() === targetUrl);
      if (!target) return { cancelled: false, error: 'Target web contents not found' };
      return target.executeJavaScript(`(async () => {
        try {
          const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
          stream.getTracks().forEach((track) => track.stop());
          return { cancelled: false };
        } catch (error) {
          return { cancelled: true, name: error.name, message: error.message };
        }
      })()`, true);
    }, pageUrl).catch((error) => ({ cancelled: false, error: error.stack || String(error) }));
    await picker.waitFor({ state: 'visible', timeout: 15_000 });
    await window.keyboard.press('Escape');
    await picker.waitFor({ state: 'hidden' });
    const cancellation = await cancelledDisplayRequest;
    assert.equal(cancellation.cancelled, true, cancellation.error || 'Display-media cancellation did not reject the request');
    assert.ok(['AbortError', 'NotAllowedError'].includes(cancellation.name),
      `Unexpected display-media cancellation error: ${cancellation.name}`);
    log('Display-media cancellation verified');

    const originalOrder = loaded.tabs.map((tab) => tab.id);
    const requestedOrder = originalOrder.slice().reverse();
    const reordered = await window.evaluate((ids) => window.electronAPI.reorderTabs(ids), requestedOrder);
    assert.deepEqual(reordered.tabs.map((tab) => tab.id).slice(0, requestedOrder.length), requestedOrder);
    log('Tab reordering verified');

    const history = await poll(
      () => window.evaluate(() => window.electronAPI.getHistory()),
      (entries) => entries.some((entry) => entry.url === pageUrl),
    );
    assert.ok(history.some((entry) => entry.title === 'Invicta smoke page'));

    await window.locator('#btn-browser-tools').click();
    log('Opening Browser tools in the shared left app panel');
    const drawer = window.locator('#workspace-drawer');
    await drawer.waitFor({ state: 'visible' });
    assert.equal(await drawer.getAttribute('aria-hidden'), 'false');
    assert.equal(await window.locator('#btn-browser-tools').getAttribute('aria-expanded'), 'true');
    assert.equal(await window.locator('#btn-browser-tools').evaluate((button) => button.classList.contains('active')), true);
    assert.equal(await sidebarPanel.isHidden(), true);
    assert.equal((await readSidebarPanel('whatsapp')).visible, false);
    const toolsPanelGeometry = await window.evaluate(() => {
      const rect = (selector) => {
        const bounds = document.querySelector(selector).getBoundingClientRect();
        return { left: bounds.left, right: bounds.right, top: bounds.top, width: bounds.width, height: bounds.height };
      };
      return {
        viewportWidth: window.innerWidth,
        rail: rect('#app-rail'),
        panel: rect('#workspace-drawer'),
        stage: rect('#browser-stage'),
      };
    });
    assert.ok(Math.abs(toolsPanelGeometry.panel.left - toolsPanelGeometry.rail.right) <= 1,
      `Browser tools panel is detached from the app rail: ${JSON.stringify(toolsPanelGeometry)}`);
    if (toolsPanelGeometry.viewportWidth > 900) {
      assert.ok(toolsPanelGeometry.stage.left >= toolsPanelGeometry.panel.right - 1,
        `Browser page did not make room for Browser tools: ${JSON.stringify(toolsPanelGeometry)}`);
    }
    await window.locator('#btn-tasks-24h-report').click();
    await window.locator('#activity-report').waitFor({ state: 'visible' });
    assert.match(await window.locator('#activity-report').textContent(), /Web pages visited: \d+/);
    await capture('05a-activity-report.png');
    await window.locator('#drawer-tab-tasks').click();
    await window.locator('#btn-tasks-extract-email').click();
    await window.waitForFunction(() => document.querySelector('#task-scan-status').textContent === 'Added 1 task.');
    await window.locator('#pending-tasks-list').getByText('Please review the report by Friday.').waitFor();
    await window.locator('#btn-tasks-extract-email').click();
    await window.waitForFunction(() => document.querySelector('#task-scan-status').textContent === 'No new tasks found.');
    await window.locator('#drawer-tab-settings').click();
    await window.locator('#drawer-panel-settings').waitFor({ state: 'visible' });
    await assertViewportContained([
      '#drawer-panel-settings', '#update-settings-card', '#btn-check-updates',
    ], 'Update settings');
    assert.equal(await window.locator('#update-settings-card').getAttribute('data-status'), 'disabled');
    assert.match(await window.locator('#update-settings-title').textContent(), /Automatic updates unavailable/);
    assert.match(await window.locator('#update-settings-status').textContent(), /installed production build/);
    assert.equal(await window.locator('#btn-check-updates').isDisabled(), true);
    assert.equal((await window.locator('#btn-check-updates').textContent()).trim(), 'Unavailable');
    await window.locator('#update-settings-card').scrollIntoViewIfNeeded();
    await capture('05-update-settings.png');
    await window.locator('#drawer-tab-focus').click();
    await window.locator('#drawer-panel-focus').waitFor({ state: 'visible' });
    await assertViewportContained(['#focus-hero', '#focus-form', '.focus-stats', '.work-launcher-grid'], 'Focus session panel');
    await window.locator('#focus-intention').fill('Complete E2E quality review');
    await window.locator('#focus-duration').selectOption('25');
    await window.locator('#btn-start-focus').click();
    await window.locator('#focus-status-pill').waitFor({ state: 'visible' });
    assert.match(await window.locator('#focus-clock').textContent(), /^2[45]:[0-5][0-9]$/);
    assert.match(await window.locator('#focus-intention-display').textContent(), /Complete E2E quality review/);
    await capture('07-focus-session.png');
    await window.locator('#btn-pause-focus').click();
    assert.equal((await window.locator('#btn-pause-focus').textContent()).trim(), 'Resume');
    await window.locator('#btn-pause-focus').click();
    assert.equal((await window.locator('#btn-pause-focus').textContent()).trim(), 'Pause');
    await window.locator('#btn-end-focus').click();
    await window.locator('#focus-status-pill').waitFor({ state: 'hidden' });
    log('Persistent focus session controls and remote-work launcher verified');
    log('Update settings state and geometry verified');
    await window.locator('#btn-close-drawer').click();
    await drawer.waitFor({ state: 'hidden' });

    const chatGptTab = () => window.evaluate((url) => window.electronAPI.getBrowserState().then((state) => {
      return state.tabs.find((tab) => tab.id === state.activeTabId && tab.url === url && !tab.isLoading);
    }), chatGptUrl);
    const visibleWebsite = (url, code) => electronApp.evaluate(async ({ BrowserWindow }, details) => {
      const shell = BrowserWindow.getAllWindows().find((item) => !item.isDestroyed());
      const view = shell.contentView.children.find((child) => child.getVisible() &&
        child.webContents && !child.webContents.isDestroyed() && child.webContents.getURL() === details.url);
      if (!view) return null;
      return { id: view.webContents.id, result: await view.webContents.executeJavaScript(details.code, true) };
    }, { url, code });
    const waitForChatGptPanel = async () => {
      await waitForSidebarPage('chatgpt', chatGptUrl);
      return poll(() => visibleWebsite(chatGptUrl, 'document.title'), Boolean);
    };

    const tabsBeforeChatGpt = await window.evaluate(() => window.electronAPI.getAllTabs());
    await window.locator('#btn-chatgpt').click();
    const initialChatGpt = await waitForChatGptPanel();
    assert.equal(await window.locator('#btn-chatgpt').getAttribute('aria-expanded'), 'true');
    assert.equal((await window.locator('#sidebar-panel-title').textContent()).trim(), 'ChatGPT');
    assert.equal((await window.evaluate(() => window.electronAPI.getAllTabs())).length, tabsBeforeChatGpt.length);
    assert.equal((await visibleWebsite(chatGptUrl, 'document.querySelector("#sign-in").textContent')).result, 'Log in');
    assert.deepEqual((await visibleWebsite(chatGptUrl, '({ require: typeof require, bridge: typeof window.electronAPI })')).result,
      { require: 'undefined', bridge: 'undefined' });
    await visibleWebsite(chatGptUrl, 'document.querySelector("#sign-in").click()');
    await poll(() => visibleWebsite(chatGptUrl, 'Boolean(document.querySelector("#signed-in"))'), (page) => page?.result);
    await captureRemotePage(chatGptUrl, '05b-chatgpt-panel.png');

    await window.locator('#btn-whatsapp').click();
    await waitForSidebarPage('whatsapp', whatsappUrl);
    assert.equal((await readSidebarPanel('chatgpt')).visible, false);
    assert.equal((await visibleWebsite(whatsappUrl, 'document.title')).id, whatsappIdentity.id);

    await window.locator('#btn-menu').click();
    await window.locator('#menu-chatgpt').click();
    assert.equal((await waitForChatGptPanel()).id, initialChatGpt.id);
    assert.equal((await readSidebarPanel('whatsapp')).visible, false);
    await window.locator('#btn-browser-tools').click();
    await window.locator('#drawer-tab-settings').click();
    await window.locator('#btn-settings-chatgpt').click();
    assert.equal((await waitForChatGptPanel()).id, initialChatGpt.id);
    await drawer.waitFor({ state: 'hidden' });

    await closeSidebar('chatgpt');
    await window.locator('#btn-new-tab').click();
    await window.locator('#quick-link-chatgpt').click();
    assert.equal((await waitForChatGptPanel()).id, initialChatGpt.id);
    await closeSidebar('chatgpt');
    await window.locator('#address-bar').press('Control+Shift+A');
    await window.locator('#command-input').fill('Open ChatGPT');
    await window.locator('.command-result').filter({ hasText: 'Open ChatGPT' }).click();
    assert.equal((await waitForChatGptPanel()).id, initialChatGpt.id);

    await window.locator('#btn-chatgpt').click();
    await sidebarPanel.waitFor({ state: 'hidden' });
    await window.locator('#address-bar').press('Control+Shift+G');
    assert.equal((await waitForChatGptPanel()).id, initialChatGpt.id);
    assert.equal((await visibleWebsite(chatGptUrl, 'document.querySelector("#signed-in").textContent')).result, 'Signed in');
    await window.locator('#btn-sidebar-open-tab').click();
    await sidebarPanel.waitFor({ state: 'hidden' });
    const fullChatGptTab = await poll(chatGptTab, Boolean);
    await poll(() => visibleWebsite(chatGptUrl, 'document.querySelector("#signed-in")?.textContent'),
      (page) => page?.id !== initialChatGpt.id && page?.result === 'Signed in');
    await window.evaluate((id) => window.electronAPI.closeTab(id), fullChatGptTab.id);
    log('ChatGPT opens in the shared sidebar and keeps its sign-in when expanded to a tab');

    const requestedCompactBounds = await electronApp.evaluate(async ({ BrowserWindow }) => {
      const shell = BrowserWindow.getAllWindows().find((candidate) => !candidate.isDestroyed());
      shell.restore();
      await new Promise((resolve) => setTimeout(resolve, 300));
      shell.setBounds({ x: 40, y: 40, width: 900, height: 650 });
      await new Promise((resolve) => setTimeout(resolve, 300));
      return shell.getBounds();
    });
    log(`Compact window bounds: ${JSON.stringify(requestedCompactBounds)}`);
    await window.waitForFunction(() => window.innerWidth <= 920 && window.innerHeight <= 670);
    await window.locator('#btn-new-tab').click();
    await window.locator('#new-tab-page').waitFor({ state: 'visible' });
    assert.equal(await window.locator('#ntp-search').inputValue(), '', 'New-tab search retained an old query');
    assert.equal(await libraryContents.isVisible(), false, 'New-tab library should remain collapsed until opened');
    await librarySummary.click();
    await libraryContents.waitFor({ state: 'visible' });
    const compactLayout = await assertViewportContained([
      '#titlebar', '.title-logo', '#workspace-tabs-strip', '#btn-add-workspace-open', '.window-controls', '#tabs-bar', '#nav-bar',
      '.omnibox-shell', '.nav-actions', '#new-tab-page', '.ntp-content', '#quick-links', '.ntp-columns',
    ], 'Compact 900px layout');
    const compactQuickLinks = await window.evaluate(() => {
      const links = Array.from(document.querySelectorAll('.quick-link')).map((element) => element.getBoundingClientRect());
      return new Set(links.map((bounds) => Math.round(bounds.top))).size;
    });
    assert.equal(compactQuickLinks, 2, 'Expected the compact quick links to form two rows');
    assert.ok(compactLayout.elements.find((item) => item.selector === '.omnibox-shell').width >= 300,
      'Compact omnibox became too narrow');
    await capture('04-compact-library-900.png');
    await librarySummary.click();
    await libraryContents.waitFor({ state: 'hidden' });
    const tabCountBeforeDensityCheck = await window.locator('#tabs-container .tab-item').count();
    for (let index = 0; index < 10; index += 1) {
      await window.evaluate(() => window.electronAPI.newTab());
    }
    await window.waitForFunction((expectedCount) => (
      document.querySelectorAll('#tabs-container .tab-item').length >= expectedCount
    ), tabCountBeforeDensityCheck + 10);
    const denseTabLayout = await window.evaluate(() => {
      const strip = document.querySelector('.tabs-scroll');
      const container = document.getElementById('tabs-container');
      const stripBounds = strip.getBoundingClientRect();
      const tabBounds = Array.from(container.querySelectorAll('.tab-item')).map((item) => {
        const bounds = item.getBoundingClientRect();
        return { left: bounds.left, right: bounds.right, width: bounds.width };
      });
      return {
        strip: { left: stripBounds.left, right: stripBounds.right },
        clientWidth: container.clientWidth,
        scrollWidth: container.scrollWidth,
        tabs: tabBounds,
      };
    });
    assert.ok(denseTabLayout.tabs.length >= tabCountBeforeDensityCheck + 10,
      `Expected a dense tab strip: ${JSON.stringify(denseTabLayout)}`);
    assert.ok(denseTabLayout.tabs[0].left >= denseTabLayout.strip.left - 1,
      `First tab escaped the strip: ${JSON.stringify(denseTabLayout)}`);
    assert.ok(denseTabLayout.tabs[denseTabLayout.tabs.length - 1].right <= denseTabLayout.strip.right + 1,
      `Last tab escaped the strip: ${JSON.stringify(denseTabLayout)}`);
    assert.ok(denseTabLayout.scrollWidth <= denseTabLayout.clientWidth + 1,
      `Dense tabs caused horizontal overflow: ${JSON.stringify(denseTabLayout)}`);
    assert.ok(denseTabLayout.tabs.every((tab) => tab.width > 0),
      `Dense tabs did not retain a visible click target: ${JSON.stringify(denseTabLayout)}`);
    log('Dense tab strip auto-sizing and containment verified');
    await capture('04-compact-900.png');
    assert.deepEqual(cspStyleViolations, [], `CSP blocked UI styling: ${cspStyleViolations.join('\n')}`);
    log('Responsive UI containment and CSP styling verified');

    if (process.env.INVICTA_E2E_SCREENSHOT) {
      const screenshotPath = path.resolve(process.env.INVICTA_E2E_SCREENSHOT);
      await window.screenshot({ path: screenshotPath, animations: 'disabled' });
      log(`Saved shell screenshot to ${screenshotPath}`);
    }

    const customSiteUrl = `${pageUrl}sidebar-site`;
    const nextSiteUrl = `${customSiteUrl}/next`;
    const customRailButton = (name) => window.locator('#app-rail').getByRole('button', {
      name: new RegExp(`^(?:Open|Close) ${name} side panel$`),
    });
    const addSidebarSite = async (url, name) => {
      await window.locator('#btn-add-sidebar-site').click();
      await window.locator('#sidebar-site-backdrop').waitFor({ state: 'visible' });
      await poll(() => readSidebarPanel('whatsapp'), (panelState) => !panelState.visible);
      await window.locator('#sidebar-site-url').fill(url);
      await window.locator('#sidebar-site-name').fill(name);
      await window.locator('#btn-save-sidebar-site').click();
      await window.locator('#sidebar-site-backdrop').waitFor({ state: 'hidden' });
      const id = await customRailButton(name).getAttribute('data-sidebar-id');
      assert.match(id, /^site-/);
      await waitForSidebarPage(id, url);
      return id;
    };
    const customSiteButton = customRailButton('Fixture site');
    await window.locator('#btn-whatsapp').click();
    await waitForSidebarPage('whatsapp', whatsappUrl);
    const customSiteId = await addSidebarSite(customSiteUrl, 'Fixture site');
    await assertViewportContained(['#app-rail', '#sidebar-panel', '#sidebar-panel-view-host', '#btn-sidebar-remove'],
      'Pinned website at compact window width');
    const fullSidebarWidth = (await readSidebarPanel(customSiteId)).bounds.width;
    await window.locator('#btn-download-popout').click();
    const downloadPopout = window.locator('#download-popout');
    await downloadPopout.waitFor({ state: 'visible' });
    const downloadLeft = await downloadPopout.evaluate((element) => element.getBoundingClientRect().left);
    await poll(() => readSidebarPanel(customSiteId), ({ visible, bounds }) =>
      visible && bounds.x + bounds.width <= downloadLeft);
    await window.locator('#btn-close-download-popout').click();
    await downloadPopout.waitFor({ state: 'hidden' });
    await poll(() => readSidebarPanel(customSiteId), ({ visible, bounds }) => visible && bounds.width === fullSidebarWidth);
    const customPage = await poll(() => visibleWebsite(customSiteUrl, 'document.querySelector("#sidebar-draft").value = "Keep this draft"'), Boolean);
    await window.locator('#btn-chatgpt').click();
    assert.equal((await waitForChatGptPanel()).id, initialChatGpt.id);
    assert.equal((await readSidebarPanel(customSiteId)).visible, false);
    await customSiteButton.click();
    await waitForSidebarPage(customSiteId, customSiteUrl);
    assert.deepEqual(await visibleWebsite(customSiteUrl, 'document.querySelector("#sidebar-draft").value'),
      { id: customPage.id, result: 'Keep this draft' });

    await visibleWebsite(customSiteUrl, 'document.querySelector("#sidebar-next").click()');
    await waitForSidebarPage(customSiteId, nextSiteUrl);
    await window.locator('#btn-sidebar-open-tab').click();
    await sidebarPanel.waitFor({ state: 'hidden' });
    const expanded = await poll(
      () => window.evaluate(() => window.electronAPI.getBrowserState()),
      (browserState) => browserState.tabs.some((tab) => tab.id === browserState.activeTabId && tab.url === nextSiteUrl),
    );
    await window.evaluate((id) => window.electronAPI.closeTab(id), expanded.activeTabId);

    const otherSiteId = await addSidebarSite(nextSiteUrl, 'Another fixture');
    assert.notEqual(otherSiteId, customSiteId);
    await closeSidebar(otherSiteId);
    await window.reload({ waitUntil: 'domcontentloaded' });
    await customSiteButton.waitFor({ state: 'visible' });
    assert.equal(await customSiteButton.getAttribute('data-sidebar-id'), customSiteId);
    assert.equal(await customRailButton('Another fixture').getAttribute('data-sidebar-id'), otherSiteId);
    await customSiteButton.click();
    const restored = await poll(() => readSidebarPanel(customSiteId), (panelState) => panelState.visible && panelState.status === 'ready');
    const restoredPage = await poll(() => visibleWebsite(restored.url, 'document.title'), Boolean);
    await window.locator('#btn-sidebar-remove').click();
    await sidebarPanel.waitFor({ state: 'hidden' });
    await customSiteButton.waitFor({ state: 'detached' });
    await poll(() => electronApp.evaluate(({ webContents }, id) => Boolean(webContents.fromId(id)), restoredPage.id),
      (exists) => !exists);
    await window.reload({ waitUntil: 'domcontentloaded' });
    await customRailButton('Another fixture').waitFor({ state: 'visible' });
    assert.equal(await customSiteButton.count(), 0);
    await customRailButton('Another fixture').click();
    await waitForSidebarPage(otherSiteId, nextSiteUrl);
    log('Custom sidebar websites retain their page when switching and save their pins through a shell reload');

    process.stdout.write('✓ Electron shell, tabs, navigation, history, tools, and sidebar smoke checks passed\n');
  } finally {
    if (electronApp) {
      await Promise.race([
        electronApp.close().catch(() => {}),
        new Promise((resolve) => setTimeout(resolve, 5000)),
      ]);
    }
    if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(profileDir, { recursive: true, force: true });
  }
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error}\n`);
  process.exitCode = 1;
});
