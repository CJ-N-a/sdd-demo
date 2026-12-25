/** Returns the orders with the given status, or all orders when no status is given. */
export function filterOrders(orders, status) {
  return status ? orders.filter((order) => order.status === status) : orders;
}

/** Returns the order count and total in cents for each status, sorted by status. */
export function summarizeOrders(orders) {
  const groups = new Map();
  for (const { status, total } of orders) {
    const group = groups.get(status) ?? { status, count: 0, total: 0 };
    group.count += 1;
    group.total += total;
    groups.set(status, group);
  }
  return [...groups.keys()].sort().map((status) => groups.get(status));
}
