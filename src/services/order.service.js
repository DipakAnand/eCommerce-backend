const orderRepository = require("../repositories/order.repository");
const cartRepository = require("../repositories/cart.repository");
const productRepository = require("../repositories/product.repository");
const AppError = require("../utils/AppError");

const { randomUUID } = require("node:crypto");

// Place order
const placeOrder = (customerId) => {
  const cart = cartRepository.getCart(customerId);

  if (cart.size === 0) {
    throw new AppError("Cart is empty", 400);
  }

  const items = [];

  // Validate all products before deducting stock
  for (const [productId, quantity] of cart) {
    const product = productRepository.findByIdSync(productId);

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    if (quantity > product.stock) {
      throw new AppError(`Insufficient stock for ${product.name}`, 409);
    }

    items.push({
      productId,
      name: product.name,
      price: product.price,
      quantity,
      subtotal: product.price * quantity,
    });
  }

  const totalPrice = items.reduce((total, item) => total + item.subtotal, 0);

  const order = {
    id: randomUUID(),
    customerId,
    items,
    totalPrice,
    status: "PLACED",
    createdAt: new Date().toISOString(),
  };

  // Deduct inventory
  for (const item of items) {
    const product = productRepository.findByIdSync(item.productId);

    productRepository.update(item.productId, {
      stock: product.stock - item.quantity,
    });
  }

  // Save order
  orderRepository.create(order);

  // Clear customer cart
  cartRepository.clearCart(customerId);

  return order;
};

// Get all customer orders
const getOrders = (customerId) => {
  return orderRepository.findByCustomerId(customerId);
};

// Get specific order
const getOrderById = (customerId, orderId) => {
  const order = orderRepository.findById(orderId);

  if (!order || order.customerId !== customerId) {
    throw new AppError("Order not found", 404);
  }

  return order;
};

// Cancel order
const cancelOrder = (customerId, orderId) => {
  const order = getOrderById(customerId, orderId);

  if (order.status !== "PLACED") {
    throw new AppError("Order cannot be cancelled", 409);
  }

  // Validate products before restoring inventory
  for (const item of order.items) {
    const product = productRepository.findByIdSync(item.productId);

    if (!product) {
      throw new AppError("Unable to restore product inventory", 409);
    }
  }

  // Restore inventory
  for (const item of order.items) {
    const product = productRepository.findByIdSync(item.productId);

    productRepository.update(item.productId, {
      stock: product.stock + item.quantity,
    });
  }

  return orderRepository.update(orderId, {
    status: "CANCELLED",
    cancelledAt: new Date().toISOString(),
  });
};

module.exports = {
  placeOrder,
  getOrders,
  getOrderById,
  cancelOrder,
};
