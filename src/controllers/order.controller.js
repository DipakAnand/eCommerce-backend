const orderService = require("../services/order.service");
const asyncHandler = require("../utils/asyncHandler");

const CUSTOMER_ID = 1;

// POST order
const placeOrder = asyncHandler(async (req, res) => {
  const order = orderService.placeOrder(CUSTOMER_ID);

  return res.status(201).json(order);
});

// GET all orders
const getOrders = asyncHandler(async (req, res) => {
  const orders = orderService.getOrders(CUSTOMER_ID);

  return res.status(200).json(orders);
});

// GET order by ID
const getOrderById = asyncHandler(async (req, res) => {
  const order = orderService.getOrderById(CUSTOMER_ID, req.params.id);

  return res.status(200).json(order);
});

// Cancel order
const cancelOrder = asyncHandler(async (req, res) => {
  const order = orderService.cancelOrder(CUSTOMER_ID, req.params.id);

  return res.status(200).json(order);
});

module.exports = {
  placeOrder,
  getOrders,
  getOrderById,
  cancelOrder,
};
