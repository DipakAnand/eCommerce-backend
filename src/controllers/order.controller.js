const orderService = require("../services/order.pg.service");

const asyncHandler = require("../utils/asyncHandler");

const AppError = require("../utils/AppError");

// Temporary development customer

const CUSTOMER_ID = 1;

// Validate order UUID

const validateOrderId = (value) => {
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (typeof value !== "string" || !uuidPattern.test(value)) {
    throw new AppError("Invalid order ID", 400);
  }

  return value;
};

// Place order

const placeOrder = asyncHandler(async (req, res) => {
  const order = await orderService.placeOrder(CUSTOMER_ID);

  return res.status(201).json(order);
});

// Get all orders

const getOrders = asyncHandler(async (req, res) => {
  const orders = await orderService.getOrders(CUSTOMER_ID);

  return res.status(200).json(orders);
});

// Get specific order

const getOrderById = asyncHandler(async (req, res) => {
  const orderId = validateOrderId(req.params.id);

  const order = await orderService.getOrderById(CUSTOMER_ID, orderId);

  return res.status(200).json(order);
});

// Cancel order

const cancelOrder = asyncHandler(async (req, res) => {
  const orderId = validateOrderId(req.params.id);

  const order = await orderService.cancelOrder(CUSTOMER_ID, orderId);

  return res.status(200).json(order);
});

module.exports = {
  placeOrder,
  getOrders,
  getOrderById,
  cancelOrder,
};
