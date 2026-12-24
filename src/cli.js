import { orders } from './data.js';
import { filterOrders } from './orders.js';

const [status] = process.argv.slice(2);

for (const { id, customer, status: state, total } of filterOrders(orders, status)) {
  console.log(`#${id} ${customer} ${state} ${(total / 100).toFixed(2)}`);
}
