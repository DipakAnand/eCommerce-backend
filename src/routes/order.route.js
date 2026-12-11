const express = require("express");

const {
  placeOrder,
  getOrders,
  getOrderById,
  cancelOrder,
} = require("../controllers/order.controller");

const { authenticate } = require("../middleware/auth.middleware");

const { authorize } = require("../middleware/authorize.middleware");

const router = express.Router();

router.use(authenticate);
router.use(authorize("CUSTOMER"));

router.post("/", placeOrder);
router.get("/", getOrders);
router.get("/:id", getOrderById);
router.patch("/:id/cancel", cancelOrder);

module.exports = router;
