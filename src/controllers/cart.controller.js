const cartService = require("../services/cart.service");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

const validateProductId = (value) => {
  if (
    !["string", "number"].includes(typeof value) ||
    !/^\d+$/.test(String(value))
  ) {
    throw new AppError("Invalid product ID", 400);
  }

  const id = Number(value);

  if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) {
    throw new AppError("Invalid product ID", 400);
  }

  return id;
};

const getCart = asyncHandler(async (req, res) => {
  const cart = await cartService.getCart(req.user.id);

  res.status(200).json({
    success: true,
    data: cart,
  });
});

const addItem = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body || {};

  const id = validateProductId(productId);

  const cart = await cartService.addItem(req.user.id, id, quantity);

  res.status(200).json({
    success: true,
    data: cart,
  });
});

const updateItem = asyncHandler(async (req, res) => {
  const productId = validateProductId(req.params.productId);

  const { quantity } = req.body || {};

  const cart = await cartService.updateItem(req.user.id, productId, quantity);

  res.status(200).json({
    success: true,
    data: cart,
  });
});

const removeItem = asyncHandler(async (req, res) => {
  const productId = validateProductId(req.params.productId);

  const cart = await cartService.removeItem(req.user.id, productId);

  res.status(200).json({
    success: true,
    data: cart,
  });
});

module.exports = {
  getCart,
  addItem,
  updateItem,
  removeItem,
};
