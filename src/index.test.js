import assert from 'node:assert/strict';
import { afterEach, beforeEach, mock, test } from 'node:test';

import { plannedGreeting } from './index.js';

let info;
let error;

beforeEach(() => {
  info = mock.method(console, 'info', () => {});
  error = mock.method(console, 'error', () => {});
});

afterEach(() => {
  mock.restoreAll();
});

test('returns a greeting for a string name and logs success', () => {
  assert.equal(plannedGreeting('World'), 'Hello, World!');
  assert.equal(info.mock.callCount(), 1);
  assert.equal(error.mock.callCount(), 0);
  const entry = JSON.parse(info.mock.calls[0].arguments[0]);
  assert.equal(entry.event, 'planned_greeting.success');
  assert.equal(entry.nameLength, 5);
});

test('accepts an empty string', () => {
  assert.equal(plannedGreeting(''), 'Hello, !');
});

test('throws TypeError for a non-string name without logging the raw value', () => {
  for (const value of [undefined, null, 42, {}, ['a']]) {
    assert.throws(() => plannedGreeting(value), {
      name: 'TypeError',
      message: `name must be a string, got ${typeof value}`,
    });
  }
  assert.equal(error.mock.callCount(), 5);
  const entry = JSON.parse(error.mock.calls[0].arguments[0]);
  assert.equal(entry.event, 'planned_greeting.invalid_input');
  assert.equal(entry.nameType, 'undefined');
  assert.equal('name' in entry, false);
});
