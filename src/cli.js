import { orders } from './data.js';
import { filterOrders, summarizeOrders } from './orders.js';

const args = process.argv.slice(2);
const summary = args.includes('--summary');
const status = args.find((arg) => arg !== '--summary');
const selected = filterOrders(orders, status);

const formatCents = (cents) => (cents / 100).toFixed(2);

if (summary) {
  for (const { status: state, count, total } of summarizeOrders(selected)) {
    console.log(`${state} ${count} ${formatCents(total)}`);
  }
} else {
  for (const { id, customer, status: state, total } of selected) {
    console.log(`#${id} ${customer} ${state} ${formatCents(total)}`);
  }
}
