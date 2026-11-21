'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { CSS, injectStyles } = require('../src/client/styles.js');

test('热更新原位替换旧样式，不保留缺少后续建议规则的旧标签', () => {
  const existing = { textContent: '.dpc-panel { display: flex; }' };
  const doc = {
    querySelector: () => existing,
    createElement: () => { throw new Error('不应创建重复标签'); },
  };
  injectStyles(doc);
  assert.equal(existing.textContent, CSS);
  assert.match(existing.textContent, /\.dpc-followups-radio/);
  injectStyles(doc);
  assert.equal(existing.textContent, CSS);
});

test('相同样式重复注入时不重新写入', () => {
  let writes = 0;
  const existing = {
    get textContent() { return CSS; },
    set textContent(value) { writes += 1; },
  };
  injectStyles({ querySelector: () => existing, createElement() {} });
  assert.equal(writes, 0);
});

test('后续建议沿用增强面板主题，不截断候选文字', () => {
  assert.match(CSS, /\.dpc-panel\.dpc-followups\s*\{[^}]*var\(--dpc-accent\)[^}]*var\(--dpc-surface\)/);
  assert.match(CSS, /\.dpc-followups-text\s*\{[^}]*white-space: normal;[^}]*overflow-wrap: anywhere;/);
  assert.match(CSS, /\.dpc-followups-option:focus-visible\s*\{[^}]*box-shadow: var\(--dpc-ring\)/);
});
