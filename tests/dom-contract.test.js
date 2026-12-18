'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'renderer', 'index.html'), 'utf8');
const renderer = fs.readFileSync(path.join(root, 'renderer', 'renderer.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'renderer', 'style.css'), 'utf8');
const main = fs.readFileSync(path.join(root, 'main.js'), 'utf8');

const htmlIds = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]);
const idSet = new Set(htmlIds);

test('renderer IDs are unique', () => {
  assert.equal(idSet.size, htmlIds.length);
});

test('literal DOM lookups have matching markup', () => {
  const requested = new Set([
    ...[...renderer.matchAll(/\$\(["']([^"']+)["']\)/g)].map((match) => match[1]),
    ...[...renderer.matchAll(/getElementById\(["']([^"']+)["']\)/g)].map((match) => match[1]),
  ]);
  const missing = [...requested].filter((id) => !idSet.has(id));
  assert.deepEqual(missing, []);
});

test('find-in-page controls and accessible landmarks exist', () => {
  for (const id of ['find-bar', 'find-input', 'find-results', 'find-prev', 'find-next', 'find-close']) {
    assert.ok(idSet.has(id), `Missing #${id}`);
  }
  assert.match(html, /role=["']tablist["']/);
  assert.match(html, /aria-live=/);
  assert.match(html, /id=["']screen-picker-modal["'][^>]*aria-labelledby=["']screen-picker-title["']/);
  assert.ok(idSet.has('screen-picker-origin'));
  for (const id of ['update-settings-card', 'update-settings-status', 'btn-check-updates', 'btn-settings-install-update']) {
    assert.ok(idSet.has(id), `Missing #${id}`);
  }
  for (const id of ['command-backdrop', 'command-input', 'command-results', 'drawer-panel-focus', 'focus-clock', 'focus-status-pill']) {
    assert.ok(idSet.has(id), `Missing #${id}`);
  }
  for (const id of [
    'app-rail', 'btn-whatsapp', 'btn-chatgpt', 'btn-browser-tools', 'btn-download-popout', 'download-popout',
    'download-popout-list', 'btn-close-download-popout', 'btn-open-all-downloads',
    'password-save-popout', 'password-save-domain', 'password-save-username',
    'btn-close-password-save', 'btn-dismiss-password-save', 'btn-confirm-password-save',
    'sidebar-panel', 'sidebar-panel-view-host', 'sidebar-panel-title', 'sidebar-panel-status',
    'whatsapp-unread-badge', 'btn-sidebar-open-tab', 'btn-sidebar-reload', 'btn-close-sidebar',
    'btn-sidebar-remove', 'sidebar-resize-handle', 'btn-add-sidebar-site', 'sidebar-site-backdrop',
    'sidebar-site-form', 'sidebar-site-url', 'sidebar-site-name', 'btn-save-sidebar-site',
    'drawer-panel-activity', 'activity-report',
  ]) {
    assert.ok(idSet.has(id), `Missing #${id}`);
  }
  assert.match(html, /Close download box; downloads will continue/);
  assert.match(html, /Available for autofill in every normal workspace/);
  assert.match(html, /id=["']sidebar-panel["'][^>]+aria-labelledby=["']sidebar-panel-title["']/);
  for (const id of ['btn-whatsapp', 'btn-chatgpt']) {
    assert.match(html, new RegExp(`id=["']${id}["'][^>]+aria-controls=["']sidebar-panel["']`));
  }
  assert.match(html, /id=["']btn-browser-tools["'][^>]+aria-controls=["']workspace-drawer["']/);
  assert.match(html, /Ctrl\+Shift\+G/);
});

test('tabwise zoom preservation and zoom bounds contract', () => {
  assert.match(main, /contents\.on\('zoom-changed'/);
  assert.match(main, /tab\.view\.webContents\.setZoomFactor/);
  assert.match(main, /CHROME_ZOOM_STEPS/);
  assert.match(renderer, /CHROME_ZOOM_STEPS/);
  assert.match(renderer, /sameId\(rawTab\.id, state\.activeTabId\).*tab\.zoom/);
  assert.match(renderer, /clamp\(factor, 0\.25, 5\.0\)/);
  assert.match(renderer, /Number\.isFinite\(Number\(res\.zoom\)\)/);
});

test('native tab surface stays below browser chrome and app rail', () => {
  assert.match(css, /--titlebar-height:\s*34px;/);
  assert.match(css, /--tabs-height:\s*42px;/);
  assert.match(css, /--nav-height:\s*52px;/);
  assert.match(css, /--app-rail-width:\s*48px;/);
  assert.match(css, /\.browser-chrome\s*{[^}]*\bz-index:\s*1200;/s);
  assert.match(css, /\.app-rail\s*{[^}]*\bz-index:\s*1100;/s);
  assert.match(css, /\.browser-stage\s*{[^}]*\bz-index:\s*1;[^}]*\boverflow:\s*hidden;/s);
  assert.match(main, /const DEFAULT_VIEW_LAYOUT = \{\s*top:\s*34 \+ 42 \+ 52,\s*left:\s*48,/s);
  assert.match(main, /function minimumViewLayout\(\)\s*{\s*return mainWindow && !mainWindow\.isDestroyed\(\) && mainWindow\.isFullScreen\(\)/s);
  assert.match(main, /function normalizeViewLayout\(layout, minLayout\)/);
  assert.match(main, /source\.top === undefined \? minimum\.top : Math\.max\(minimum\.top, source\.top\)/);
  assert.match(main, /source\.left === undefined \? minimum\.left : Math\.max\(minimum\.left, source\.left\)/);
  assert.match(main, /let tabsVisible = false;\s*let shellLayoutReady = false;/);
  assert.match(main, /shellLayoutReady = true;\s*viewLayout = next;\s*resizeViews\(\);/);
  assert.match(main, /viewLayout = bounds\.layout;/);
  assert.match(main, /prepareRemoteContentView\(view\);\s*mainWindow\.contentView\.addChildView\(view\);\s*prepareRemoteContentView\(view\);/s);
});

test('HTTP Basic Auth prompts belong to their tab and leave browser controls usable', () => {
  assert.match(html, /id=["']http-auth-modal-backdrop["'][^>]*role=["']dialog["']/);
  assert.match(html, /id=["']http-auth-modal-backdrop["'][^>]*aria-modal=["']false["']/);
  assert.match(html, /<main class=["']browser-stage["'] id=["']browser-stage["'][^>]*>[\s\S]*<\/main>\s*(?:<!--[\s\S]*?-->\s*)?<div[^>]*id=["']http-auth-modal-backdrop["']/);
  assert.match(css, /\.http-auth-backdrop\s*{[^}]*\bposition:\s*fixed;[^}]*\btop:\s*var\(--http-auth-top,[^)]*\);[^}]*\bleft:\s*var\(--http-auth-left,[^)]*\);[^}]*\boverflow:\s*hidden;/s);
  assert.doesNotMatch(css, /body\.(?:sidebar-panel-open|tools-panel-open|fullscreen) \.http-auth-backdrop/);
  assert.doesNotMatch(renderer, /\[els\.httpAuthBackdrop, els\.httpAuthModal\]/,
    'Tab auth prompts must stay outside the global modal focus trap');
  assert.doesNotMatch(renderer, /(?:open|close)ModalSurface\(els\.httpAuthBackdrop/);
  assert.match(renderer, /httpAuthRequests:\s*new Map\(/);
  assert.match(renderer, /function syncHttpAuthPrompt\(/);
  assert.match(renderer, /api\.on\('http-auth-closed'/);
  assert.match(main, /sendToShell\('http-auth-request',\s*\{\s*requestId,\s*tabId:\s*sidebarSurface \? null : requestingTab\.id,/);
  assert.match(main, /sidebarId:\s*sidebarSurface\.panel\.id,\s*workspaceId:\s*sidebarSurface\.workspaceId/);
  assert.match(main, /function hasPendingHttpAuthForTab\(/);
  assert.match(main, /function cancelHttpAuthRequestsForTab\(/);
  assert.match(main, /sendToShell\('http-auth-closed',\s*\{[^}]*requestId[^}]*tabId:\s*entry\.tabId/);
});

test('ChatGPT launch controls replace the old chat and provider settings', () => {
  for (const id of ['btn-chatgpt', 'quick-link-chatgpt', 'menu-chatgpt', 'btn-settings-chatgpt']) {
    assert.ok(idSet.has(id), `Missing #${id}`);
  }
  assert.match(renderer, /title: 'Open ChatGPT'[^\n]*run: openChatGpt/);
  assert.doesNotMatch(html, /InvictaTill AI|setting-ai-|setting-live-writing|drawer-panel-chat/);
});

test('renderer avoids executable HTML and dynamic code sinks', () => {
  assert.ok(!/\.innerHTML\s*=/.test(renderer));
  assert.ok(!/insertAdjacentHTML/.test(renderer));
  assert.ok(!/\beval\s*\(/.test(renderer));
  assert.ok(!/new\s+Function\s*\(/.test(renderer));
});

test('UI styling stays compatible with the strict content security policy', () => {
  assert.ok(!/\sstyle\s*=/.test(html), 'Inline HTML styles are blocked by style-src self');
  // Note: .style. access is intentionally used for live drag positioning on the download
  // popout and the sidebar resize handle — these are runtime pixel operations, not layout.
  // We ban cssText (which sets multiple properties at once and bypasses review).
  assert.ok(!/\bcssText\b/.test(renderer), 'cssText bypasses the shared component system');
  assert.match(html, /<link\s+rel=["']stylesheet["']\s+href=["']style\.css["']>/);
});

test('open tabs share the available strip width instead of overflowing', () => {
  assert.match(css, /\.tabs-container\s*{[^}]*\bwidth:\s*100%;[^}]*\bmin-width:\s*0;/s);
  assert.match(css, /\.tab-item\s*{[^}]*\bmin-width:\s*0;[^}]*\bmax-width:\s*238px;[^}]*\bflex:\s*1\s+1\s+0;/s);
  assert.match(css, /@container\s+browser-tab\s*\(max-width:\s*92px\)/);
});

test('Reading List has accessible save, library, preview, and private-mode surfaces', () => {
  for (const id of [
    'btn-reading-save', 'btn-reading-list-rail', 'reading-rail-badge', 'drawer-tab-reading',
    'drawer-panel-reading', 'reading-search', 'reading-list', 'reading-empty', 'reading-summary',
    'btn-save-current-reading', 'btn-clear-read-pages', 'reading-private-note',
    'ntp-reading-section', 'reading-preview-list', 'menu-reading-list',
  ]) {
    assert.ok(idSet.has(id), `Missing #${id}`);
  }
  assert.match(preloadText(), /getReadingList[\s\S]*get-reading-list/);
  assert.match(main, /registerHandler\('save-reading-list'/);
  assert.match(main, /privateInstance\) throw new Error\('Reading List changes are unavailable in private windows'/);
  assert.match(renderer, /function toggleReadingItem\(/);
  assert.match(renderer, /function renderReadingPreview\(/);
  const closeFind = renderer.match(/async function closeFindBar\(\) \{[\s\S]*?\n\}/);
  assert.ok(closeFind);
  assert.doesNotMatch(closeFind[0], /importModalBackdrop/);
});

function preloadText() {
  return fs.readFileSync(path.join(root, 'preload.js'), 'utf8');
}

test('downloads use a roomy top-right side panel with usable controls', () => {
  assert.match(css, /\.download-popout\s*{[^}]*\btop:\s*calc\(var\(--chrome-height\)\s*\+\s*8px\);/s);
  assert.match(css, /\.download-popout\s*{[^}]*\bwidth:\s*min\(420px,/s);
  assert.match(css, /\.download-mini-actions button\s*{[^}]*\bheight:\s*27px;/s);
  assert.match(html, /class=["']download-popout-header-icon["']/);
  assert.match(renderer, /recent download.*closing this panel will not delete files/);
  assert.match(renderer, /classList\.toggle\('download-popout-open', state\.downloadPopoutOpen\)/);
});
