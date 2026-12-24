import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterOrders } from '../src/orders.js';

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
