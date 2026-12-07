const orders = require("../data/orders");

const create = (order) => {
  orders.set(order.id, order);
  return order;
};

const findById = (id) => {
  return orders.get(id);
};

const findByCustomerId = (customerId) => {
  return Array.from(orders.values()).filter(
    (order) => order.customerId === customerId
  );
};

const update = (id, data) => {
  const order = orders.get(id);

  if (!order) return null;

  const updatedOrder = {
    ...order,
    ...data,
    id: order.id,
  };

  orders.set(id, updatedOrder);

  return updatedOrder;
};

module.exports = {
  create,
  findById,
  findByCustomerId,
  update,
};
