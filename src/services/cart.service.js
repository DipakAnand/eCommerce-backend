const cartRepository = require("../repositories/cart.pg.repository");

const productRepository = require("../repositories/product.pg.repository");

const AppError = require("../utils/AppError");

// Validate quantity

const validateQuantity = (quantity) => {
  if (
    !Number.isSafeInteger(quantity) ||
    quantity <= 0 ||
    quantity > 2147483647
  ) {
    throw new AppError("Invalid quantity", 400);
  }
};

// Get complete customer cart

const getCart = async (customerId) => {
  const cartItems = await cartRepository.getCart(customerId);

  const items = cartItems.map((item) => ({
    productId: item.productId,
    name: item.name,
    price: item.price,
    quantity: item.quantity,
    subtotal: item.subtotal,
  }));

  const totalQuantity = items.reduce((total, item) => total + item.quantity, 0);

  const totalPrice = items.reduce((total, item) => total + item.subtotal, 0);

  return {
    customerId,
    items,
    totalQuantity,
    totalPrice,
  };
};

// Add product to cart

const addItem = async (customerId, productId, quantity) => {
  validateQuantity(quantity);

  const product = await productRepository.findById(productId);

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  const item = await cartRepository.addItem(customerId, productId, quantity);

  if (!item) {
    throw new AppError("Insufficient stock", 409);
  }

  return getCart(customerId);
};

// Update cart item quantity

const updateItem = async (customerId, productId, quantity) => {
  validateQuantity(quantity);

  const product = await productRepository.findById(productId);

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  const cartItems = await cartRepository.getCart(customerId);

  const existingItem = cartItems.find((item) => item.productId === productId);

  if (!existingItem) {
    throw new AppError("Item not found in cart", 404);
  }

  const updatedItem = await cartRepository.updateItem(
    customerId,
    productId,
    quantity
  );

  if (!updatedItem) {
    throw new AppError("Item unavailable or insufficient stock", 409);
  }

  return getCart(customerId);
};

// Remove product from cart

const removeItem = async (customerId, productId) => {
  const removed = await cartRepository.removeItem(customerId, productId);

  if (!removed) {
    throw new AppError("Item not found in cart", 404);
  }

  return getCart(customerId);
};

module.exports = {
  getCart,
  addItem,
  updateItem,
  removeItem,
};
