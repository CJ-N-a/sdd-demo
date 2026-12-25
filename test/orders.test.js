import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterOrders, summarizeOrders } from '../src/orders.js';

const orders = [
  { id: 1, status: 'paid', total: 2000 },
  { id: 2, status: 'open', total: 3550 },
];

test('returns only orders with the given status', () => {
  assert.deepEqual(filterOrders(orders, 'paid'), [orders[0]]);
});

test('returns all orders when no status is given', () => {
  assert.deepEqual(filterOrders(orders), orders);
});

test('summarizes count and total for each status, sorted by status', () => {
  const input = [...orders, { id: 3, status: 'paid', total: 1275 }];

  assert.deepEqual(summarizeOrders(input), [
    { status: 'open', count: 1, total: 3550 },
    { status: 'paid', count: 2, total: 3275 },
  ]);
});

test('treats statuses that differ in case as distinct, capitals first', () => {
  const input = [
    { id: 1, status: 'paid', total: 100 },
    { id: 2, status: 'Paid', total: 200 },
  ];

  assert.deepEqual(summarizeOrders(input), [
    { status: 'Paid', count: 1, total: 200 },
    { status: 'paid', count: 1, total: 100 },
  ]);
});

test('returns an empty summary for no orders', () => {
  assert.deepEqual(summarizeOrders([]), []);
});
