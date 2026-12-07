const express = require("express");

const {
  placeOrder,
  getOrders,
  getOrderById,
  cancelOrder,
} = require("../controllers/order.controller");

const router = express.Router();

router.post("/", placeOrder);

router.get("/", getOrders);

router.get("/:id", getOrderById);

router.patch("/:id/cancel", cancelOrder);

module.exports = router;
