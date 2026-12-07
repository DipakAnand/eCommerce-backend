const cartRepository = require("../repositories/cart.repository");
const productRepository = require("../repositories/product.repository");
const AppError = require("../utils/AppError");

// Validate quantity
const validateQuantity = (quantity) => {
  if (!Number.isSafeInteger(quantity) || quantity <= 0) {
    throw new AppError("Invalid quantity", 400);
  }
};

// Get cart with calculated totals
const getCart = async (customerId) => {
  const cart = cartRepository.getCart(customerId);

  const items = await Promise.all(
    Array.from(cart.entries()).map(async ([productId, quantity]) => {
      const product = await productRepository.findById(productId);

      if (!product) {
        throw new AppError(`Product ${productId} is unavailable`, 409);
      }

      return {
        productId,
        name: product.name,
        price: product.price,
        quantity,
        subtotal: product.price * quantity,
      };
    })
  );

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

  const cart = cartRepository.getCart(customerId);

  const existingQuantity = cart.get(productId) || 0;

  const newQuantity = existingQuantity + quantity;

  if (!Number.isSafeInteger(newQuantity) || newQuantity > product.stock) {
    throw new AppError("Insufficient stock", 409);
  }

  cartRepository.setItem(customerId, productId, newQuantity);

  return getCart(customerId);
};

// Update product quantity
const updateItem = async (customerId, productId, quantity) => {
  validateQuantity(quantity);

  const product = await productRepository.findById(productId);

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  const cart = cartRepository.getCart(customerId);

  if (!cart.has(productId)) {
    throw new AppError("Item not found in cart", 404);
  }

  if (quantity > product.stock) {
    throw new AppError("Insufficient stock", 409);
  }

  cartRepository.setItem(customerId, productId, quantity);

  return getCart(customerId);
};

// Remove product from cart
const removeItem = async (customerId, productId) => {
  const removed = cartRepository.removeItem(customerId, productId);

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
