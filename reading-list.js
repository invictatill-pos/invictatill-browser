'use strict';

const MAX_READING_ITEMS = 1000;
const MAX_READING_URL_LENGTH = 8192;
const MAX_READING_TITLE_LENGTH = 500;
const MAX_READING_ID_LENGTH = 200;

function readingId() {
  return 'reading-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

function cleanText(value, fallback, maxLength) {
  const text = typeof value === 'string'
    ? value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim()
    : '';
  return (text || fallback).slice(0, maxLength);
}

function sanitizeReadingItem(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError('Invalid Reading List item');
  }
  if (typeof value.url !== 'string' || value.url.length > MAX_READING_URL_LENGTH) {
    throw new TypeError('Reading List URL is invalid or too long');
  }

  let parsed;
  try {
    parsed = new URL(value.url);
  } catch (error) {
    throw new TypeError('Reading List URL is invalid');
  }
  if ((parsed.protocol !== 'https:' && parsed.protocol !== 'http:') || parsed.username || parsed.password) {
    throw new TypeError('Reading List supports only public HTTP(S) page addresses');
  }

  const createdAt = Number.isFinite(value.createdAt) && value.createdAt >= 0
    ? Math.min(value.createdAt, 8640000000000000)
    : Date.now();
  const read = value.read === true;
  const readAt = read && Number.isFinite(value.readAt) && value.readAt >= 0
    ? Math.min(value.readAt, 8640000000000000)
    : null;
  const url = parsed.href;

  return {
    id: cleanText(value.id, readingId(), MAX_READING_ID_LENGTH),
    title: cleanText(value.title, parsed.hostname || url, MAX_READING_TITLE_LENGTH),
    url,
    createdAt,
    read,
    readAt,
  };
}

function normalizeReadingList(value, options) {
  const allowInvalid = Boolean(options && options.allowInvalid);
  if (!Array.isArray(value)) {
    if (allowInvalid) return [];
    throw new TypeError('Reading List must be an array');
  }
  if (!allowInvalid && value.length > MAX_READING_ITEMS) {
    throw new RangeError('Reading List is full');
  }

  const result = [];
  const urls = new Set();
  const ids = new Set();
  for (const candidate of value.slice(0, MAX_READING_ITEMS)) {
    let item;
    try {
      item = sanitizeReadingItem(candidate);
    } catch (error) {
      if (allowInvalid) continue;
      throw error;
    }
    if (urls.has(item.url)) continue;
    if (ids.has(item.id)) item.id = readingId();
    urls.add(item.url);
    ids.add(item.id);
    result.push(item);
  }
  return result;
}

module.exports = {
  MAX_READING_ITEMS,
  MAX_READING_URL_LENGTH,
  normalizeReadingList,
  sanitizeReadingItem,
};
