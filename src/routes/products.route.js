const express = require('express');
const {
  getProducts,
  createProduct,
  getProductById,
  updateProduct,
  deleteProduct,
  exportProducts,
} = require("../controllers/product.controllers");

const {validateProduct, validateUpdateProduct}  = require('../middleware/product.validate');
const { authenticate } = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/authorize.middleware");
const router = express.Router();
router.get('/', getProducts);
router.post("/", validateProduct, createProduct);

router.get("/", getProducts);

router.get("/export", authenticate, authorize("ADMIN"), exportProducts);

router.get("/:id", getProductById);

router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  validateProduct,
  createProduct
);

router.patch(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  validateUpdateProduct,
  updateProduct
);

router.delete("/:id", authenticate, authorize("ADMIN"), deleteProduct);

module.exports = router;


module.exports = router; 