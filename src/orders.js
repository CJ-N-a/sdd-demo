/** Returns the orders with the given status, or all orders when no status is given. */
export function filterOrders(orders, status) {
  return status ? orders.filter((order) => order.status === status) : orders;
}
