const cartService = require("../services/cart.service");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

// Temporary customer ID until authentication
const CUSTOMER_ID = 1;

// Validate product ID
const validateProductId = (value) => {
  const id = Number(value);

  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new AppError("Invalid product ID", 400);
  }

  return id;
};

// GET cart
const getCart = asyncHandler(async (req, res) => {
  const cart = await cartService.getCart(CUSTOMER_ID);

  return res.status(200).json(cart);
});

// POST cart item
const addItem = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body || {};

  const id = validateProductId(productId);

  const cart = await cartService.addItem(CUSTOMER_ID, id, quantity);

  return res.status(200).json(cart);
});

// PATCH cart item
const updateItem = asyncHandler(async (req, res) => {
  const id = validateProductId(req.params.productId);

  const { quantity } = req.body || {};

  const cart = await cartService.updateItem(CUSTOMER_ID, id, quantity);

  return res.status(200).json(cart);
});

// DELETE cart item
const removeItem = asyncHandler(async (req, res) => {
  const id = validateProductId(req.params.productId);

  const cart = await cartService.removeItem(CUSTOMER_ID, id);

  return res.status(200).json(cart);
});

module.exports = {
  getCart,
  addItem,
  updateItem,
  removeItem,
};
