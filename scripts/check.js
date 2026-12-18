'use strict';

const { spawnSync } = require('node:child_process');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const files = [
  'main.js',
  'preload.js',
  'remote-preload.js',
  'updater-controller.js',
  'focus-controller.js',
  'workspace-state.js',
  'reading-list.js',
  'extension-manager.js',
  path.join('renderer', 'renderer.js'),
  path.join('scripts', 'check.js'),
  path.join('scripts', 'after-pack.js'),
  path.join('scripts', 'verify-update-feed.js'),
  path.join('tests', 'security.test.js'),
  path.join('tests', 'remote-preload.test.js'),
  path.join('tests', 'credential-origin.test.js'),
  path.join('tests', 'extension-security.test.js'),
  path.join('tests', 'page-shortcuts.test.js'),
  path.join('tests', 'dom-contract.test.js'),
  path.join('tests', 'package.test.js'),
  path.join('tests', 'updater.test.js'),
  path.join('tests', 'update-feed.test.js'),
  path.join('tests', 'focus-controller.test.js'),
  path.join('tests', 'workspace-state.test.js'),
  path.join('tests', 'reading-list.test.js'),
  path.join('tests', 'electron-smoke.js'),
  path.join('tests', 'report-workflows.js'),
  path.join('tests', 'electron-layout.js'),
  path.join('tests', 'view-layout.test.js'),
  path.join('tests', 'download-session.test.js'),
];

for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', path.join(root, file)], {
    cwd: root,
    encoding: 'utf8',
  });

  if (result.status !== 0) {
    process.stderr.write(result.stderr || result.stdout || `Syntax check failed: ${file}\n`);
    process.exit(result.status || 1);
  }

  process.stdout.write(`✓ ${file}\n`);
}
