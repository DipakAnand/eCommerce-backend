const carts = require("../data/carts");

const getCart = (customerId) => {
  return carts.get(customerId) || new Map();
};

const setItem = (customerId, productId, quantity) => {
  const addToCart = getCart(customerId);

  addToCart.set(productId, quantity);

  carts.set(customerId, addToCart);
};

const removeItem = (customerId, productId) => {
  const cart = getCart(customerId);

  return cart.delete(productId);
};
const clearCart = (customerId) => {
  return carts.delete(customerId);
};
module.exports = {
  getCart,
  setItem,
  removeItem,
  clearCart
};
