const express = require("express");

const router = express.Router();

const {
  getCart,
  addItem,
  updateItem,
  removeItem,
} = require("../controllers/cart.controller");

router.get("/", getCart);

router.post("/items", addItem);

router.patch("/items/:productId", updateItem);

router.delete("/items/:productId", removeItem);

module.exports = router;
