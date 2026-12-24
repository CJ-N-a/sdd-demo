import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { orders } from '../src/data.js';

const cli = fileURLToPath(new URL('../src/cli.js', import.meta.url));

function run(...args) {
  return spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });
}

test('lists all orders when no arguments are given', () => {
  const { stdout, status } = run();

  assert.equal(stdout, '#1 Ann paid 20.00\n#2 Bob open 35.50\n#3 Cleo paid 12.75\n');
  assert.equal(status, 0);
});

test('lists only orders with the given status', () => {
  const { stdout, status } = run('paid');

  assert.equal(stdout, '#1 Ann paid 20.00\n#3 Cleo paid 12.75\n');
  assert.equal(status, 0);
});

test('prints nothing for an unknown status', () => {
  const { stdout, status } = run('unknown');

  assert.equal(stdout, '');
  assert.equal(status, 0);
});

test('prints one summary line for each status', () => {
  const { stdout, status } = run('--summary');

  assert.equal(stdout, 'open 1 35.50\npaid 2 32.75\n');
  assert.equal(status, 0);
});

test('limits the summary to a status given before or after --summary', () => {
  for (const args of [['--summary', 'paid'], ['paid', '--summary']]) {
    const { stdout, status } = run(...args);

    assert.equal(stdout, 'paid 2 32.75\n');
    assert.equal(status, 0);
  }
});

test('prints an empty summary for an unknown status', () => {
  const { stdout, status } = run('--summary', 'unknown');

  assert.equal(stdout, '');
  assert.equal(status, 0);
});

test('prints a plain-text summary without order lines or customer names', () => {
  const { stdout, status } = run('--summary');

  assert.equal(status, 0);
  assert.doesNotMatch(stdout, /^#/m);
  for (const { customer } of orders) {
    assert.ok(!stdout.includes(customer));
  }
  assert.match(stdout, /^[\x20-\x7e\n]+$/);
});
