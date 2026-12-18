'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const {
  MAX_READING_ITEMS,
  normalizeReadingList,
  sanitizeReadingItem,
} = require('../reading-list');

test('Reading List canonicalizes web pages and preserves read state', () => {
  const item = sanitizeReadingItem({
    id: ' saved-page ',
    title: '  A useful\narticle  ',
    url: 'HTTPS://Example.COM:443/guide?q=1#part',
    createdAt: 100,
    read: true,
    readAt: 200,
    unexpected: 'discarded',
  });
  assert.deepEqual(item, {
    id: 'saved-page',
    title: 'A useful article',
    url: 'https://example.com/guide?q=1#part',
    createdAt: 100,
    read: true,
    readAt: 200,
  });
});

test('Reading List rejects non-web, credential-bearing, malformed, and oversized values', () => {
  for (const url of ['javascript:alert(1)', 'data:text/html,hello', 'file:///C:/private.txt', 'https://user:secret@example.com']) {
    assert.throws(() => sanitizeReadingItem({ url }), /HTTP\(S\)|invalid/i);
  }
  assert.throws(() => sanitizeReadingItem({ url: 'https://example.com/' + 'x'.repeat(9000) }), /too long/);
  assert.throws(() => normalizeReadingList({}), /array/);
  assert.throws(() => normalizeReadingList(new Array(MAX_READING_ITEMS + 1).fill({ url: 'https://example.com' })), /full/);
});

test('Reading List deduplicates canonical URLs and repairs duplicate ids', () => {
  const list = normalizeReadingList([
    { id: 'same', title: 'Newest', url: 'https://example.com/', createdAt: 20 },
    { id: 'other', title: 'Duplicate URL', url: 'https://example.com:443/', createdAt: 10 },
    { id: 'same', title: 'Another page', url: 'https://example.org/', createdAt: 5 },
  ]);
  assert.equal(list.length, 2);
  assert.equal(list[0].title, 'Newest');
  assert.equal(list[1].title, 'Another page');
  assert.notEqual(list[0].id, list[1].id);
});

test('Reading List storage recovery skips corrupt entries without losing valid pages', () => {
  const list = normalizeReadingList([
    null,
    { url: 'javascript:alert(1)' },
    { title: 'Valid page', url: 'https://example.com/article' },
  ], { allowInvalid: true });
  assert.equal(list.length, 1);
  assert.equal(list[0].title, 'Valid page');
  assert.equal(list[0].read, false);
  assert.equal(list[0].readAt, null);
});
