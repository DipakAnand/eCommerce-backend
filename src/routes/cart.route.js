const express = require("express");

const {
  getCart,
  addItem,
  updateItem,
  removeItem,
} = require("../controllers/cart.controller");

const { authenticate } = require("../middleware/auth.middleware");

const { authorize } = require("../middleware/authorize.middleware");

const router = express.Router();

router.use(authenticate);
router.use(authorize("CUSTOMER"));

router.get("/", getCart);
router.post("/items", addItem);
router.patch("/items/:productId", updateItem);
router.delete("/items/:productId", removeItem);

module.exports = router;
