const express = require('express');
const {getProducts, createProduct,getProductById,updateProduct,deleteProduct} = require('../controllers/product.controllers');

const {validateProduct, validateUpdateProduct}  = require('../middleware/product.validate');
const router = express.Router();

router.get('/', getProducts);
router.post("/", validateProduct, createProduct);
router.get("/:id", getProductById);
router.patch("/:id", validateUpdateProduct, updateProduct);
router.patch("/:id", deleteProduct);

module.exports = router; 