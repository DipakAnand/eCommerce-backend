const orderRepository = require("../repositories/order.pg.repository");

const AppError = require("../utils/AppError");

const { withTransaction } = require("../utils/transaction.utils");

const { toPaise, fromPaise } = require("../utils/money.utils");

const MAX_ORDER_PAISE = 99999999999999n;

// Map database item to API response

const mapOrderItem = (item) => ({
  productId: item.productId,
  name: item.name,
  price: Number(item.price),
  quantity: item.quantity,
  subtotal: Number(item.subtotal),
});

// Map database order to API response

const mapOrder = (order, items) => ({
  id: order.id,
  customerId: order.customerId,
  items: items.map(mapOrderItem),
  totalPrice: Number(order.totalPrice),
  status: order.status,
  createdAt: order.createdAt,
  cancelledAt: order.cancelledAt || null,
});

// Place order

const placeOrder = async (customerId) => {
  return withTransaction(async (client) => {
    const cart = await orderRepository.lockCart(client, customerId);

    if (!cart) {
      throw new AppError("Cart is empty", 400);
    }

    const cartItems = await orderRepository.getCheckoutItems(client, cart.id);

    if (cartItems.length === 0) {
      throw new AppError("Cart is empty", 400);
    }

    let totalPaise = 0n;

    for (const item of cartItems) {
      if (item.quantity > item.stock) {
        throw new AppError(`Insufficient stock for ${item.name}`, 409);
      }

      totalPaise += toPaise(item.price) * BigInt(item.quantity);

      if (totalPaise > MAX_ORDER_PAISE) {
        throw new AppError("Order amount exceeds supported limit", 400);
      }
    }

    const totalPrice = fromPaise(totalPaise);

    const order = await orderRepository.createOrder(
      client,
      customerId,
      totalPrice
    );

    const orderItems = [];

    for (const item of cartItems) {
      const savedItem = await orderRepository.createOrderItem(
        client,
        order.id,
        item
      );

      const updatedProduct = await orderRepository.deductStock(
        client,
        item.productId,
        item.quantity
      );

      if (!updatedProduct) {
        throw new AppError(`Insufficient stock for ${item.name}`, 409);
      }

      orderItems.push(savedItem);
    }

    await orderRepository.clearCart(client, cart.id);

    return mapOrder(order, orderItems);
  });
};

// Get all customer orders

const getOrders = async (customerId) => {
  const orders = await orderRepository.findByCustomerId(customerId);

  return orders.map((order) => ({
    id: order.id,
    customerId: order.customerId,
    totalPrice: Number(order.totalPrice),
    status: order.status,
    createdAt: order.createdAt,
    cancelledAt: order.cancelledAt || null,
  }));
};

// Get specific order with items

const getOrderById = async (customerId, orderId) => {
  const order = await orderRepository.findById(customerId, orderId);

  if (!order) {
    throw new AppError("Order not found", 404);
  }

  const items = await orderRepository.findOrderItems(orderId);

  return mapOrder(order, items);
};

// Cancel order safely

const cancelOrder = async (customerId, orderId) => {
  return withTransaction(async (client) => {
    // 1. Lock order and validate ownership

    const order = await orderRepository.lockOrder(client, customerId, orderId);

    if (!order) {
      throw new AppError("Order not found", 404);
    }

    // 2. Validate order status

    if (order.status !== "PLACED") {
      throw new AppError("Order cannot be cancelled", 409);
    }

    // 3. Retrieve historical order items

    const items = await orderRepository.findOrderItems(orderId, client);

    if (items.length === 0) {
      throw new AppError("Order contains no items", 409);
    }

    // 4. Restore product inventory

    for (const item of items) {
      const updatedProduct = await orderRepository.restoreStock(
        client,
        item.productId,
        item.quantity
      );

      if (!updatedProduct) {
        throw new AppError("Unable to restore product inventory", 409);
      }
    }

    // 5. Update order status

    const cancelledOrder = await orderRepository.cancelOrder(client, orderId);

    if (!cancelledOrder) {
      throw new AppError("Order cannot be cancelled", 409);
    }

    // 6. Return cancelled order

    return mapOrder(cancelledOrder, items);
  });
};

module.exports = {
  placeOrder,
  getOrders,
  getOrderById,
  cancelOrder,
};
