'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'remote-preload.js'), 'utf8');

class Element {
  constructor({ descendants = [], selectors = [], shadowRoot, isConnected = true, disabled = false } = {}) {
    Object.assign(this, { descendants, selectors, shadowRoot, isConnected, disabled });
    this.queries = [];
  }

  matches(selector) {
    return selector.split(', ').some((candidate) => this.selectors.includes(candidate));
  }

  querySelectorAll(selector) {
    this.queries.push(selector);
    return selector === '*' ? this.descendants : this.descendants.filter((node) => node.matches(selector));
  }

  getClientRects() { return [{}]; }
}

function shadowRoot(descendants = []) {
  return Object.assign(new Element({ descendants }), { mode: 'open' });
}

function fixture(descendants) {
  const document = new Element({ descendants });
  document.readyState = 'complete';
  document.addEventListener = () => {};
  const observed = [];
  let handleMutations;
  const context = vm.createContext({
    document,
    Element,
    location: { protocol: 'https:' },
    MutationObserver: class {
      constructor(callback) { handleMutations = callback; }

      observe(root, options) {
        assert.equal(options.childList, true);
        assert.equal(options.subtree, true);
        observed.push(root);
      }
    },
    require: () => ({ ipcRenderer: {} }),
    setTimeout: () => 1,
    clearTimeout: () => {},
  });
  vm.runInContext(source, context, { filename: 'remote-preload.js' });
  return { document, context, observed, mutate: (...addedNodes) => handleMutations([{ addedNodes }]) };
}

test('credential observation registers the document and nested open shadow roots only once', () => {
  const existingShadow = shadowRoot();
  const { document, observed, mutate } = fixture([new Element({ shadowRoot: existingShadow })]);
  assert.deepEqual(observed, [document, existingShadow]);

  const innerShadow = shadowRoot();
  const outerShadow = shadowRoot([new Element({ shadowRoot: innerShadow })]);
  const host = new Element({ shadowRoot: outerShadow });
  const wrapper = new Element({ descendants: [host] });
  const disconnectedHost = new Element({ shadowRoot: shadowRoot(), isConnected: false });
  mutate(wrapper, host, disconnectedHost);
  mutate(new Element(), new Element());
  assert.deepEqual(observed, [document, existingShadow, outerShadow, innerShadow]);
});

test('autofill preserves username preference across shadow roots in one DOM search', () => {
  const email = new Element({ selectors: ['input[type="email"]'] });
  const disabledUsername = new Element({ selectors: ['input[autocomplete~="username"]'], disabled: true });
  const preferred = new Element({ selectors: ['input[autocomplete~="email"]'] });
  const shadow = shadowRoot([preferred]);
  const { document, context } = fixture([email, disabledUsername, new Element({ shadowRoot: shadow })]);
  document.queries.length = 0;
  shadow.queries.length = 0;

  assert.equal(context.usernameInput(document, true), preferred);
  for (const root of [document, shadow]) {
    assert.equal(root.queries.length, 2);
    assert.match(root.queries[0], /\[autocomplete~="username"\].*\[type="email"\]/);
    assert.equal(root.queries[1], '*');
  }

  const textInput = new Element({ selectors: ['input[type="text"]'] });
  const other = new Element({ descendants: [textInput] });
  assert.equal(context.usernameInput(other, true), null);
  assert.equal(context.usernameInput(other, false), textInput);
});
