const productService = require("../services/product.service");

const asyncHandler = require("../utils/asyncHandler");

const AppError = require("../utils/AppError");

const { deleteFile } = require("../utils/file.utils");

// Validate product ID

const validateProductId = (value) => {
  const id = Number(value);

  if (
    !/^\d+$/.test(value) ||
    !Number.isSafeInteger(id) ||
    id <= 0 ||
    id > 2147483647
  ) {
    throw new AppError("Invalid product ID", 400);
  }

  return id;
};

// Get all products

const getProducts = asyncHandler(async (req, res) => {
  const {
    page = "1",
    limit = "10",
    search,
    minPrice,
    maxPrice,
    inStock,
    sortBy,
    order = "asc",
  } = req.query;

  const pageNumber = Number(page);

  const limitNumber = Number(limit);

  if (
    typeof page !== "string" ||
    !/^\d+$/.test(page) ||
    !Number.isSafeInteger(pageNumber) ||
    pageNumber < 1
  ) {
    throw new AppError("Invalid page number", 400);
  }

  if (
    typeof limit !== "string" ||
    !/^\d+$/.test(limit) ||
    !Number.isSafeInteger(limitNumber) ||
    limitNumber < 1 ||
    limitNumber > 100
  ) {
    throw new AppError("Limit must be between 1 and 100", 400);
  }

  const offset = (pageNumber - 1) * limitNumber;

  if (!Number.isSafeInteger(offset)) {
    throw new AppError("Pagination offset is too large", 400);
  }

  const filters = {};

  // Search validation

  if (search !== undefined) {
    if (typeof search !== "string" || !search.trim() || search.length > 100) {
      throw new AppError("Invalid search value", 400);
    }

    filters.search = search.trim();
  }

  // Minimum price validation

  if (minPrice !== undefined) {
    if (
      typeof minPrice !== "string" ||
      !/^\d+(\.\d+)?$/.test(minPrice) ||
      !Number.isFinite(Number(minPrice))
    ) {
      throw new AppError("Invalid minimum price", 400);
    }

    filters.minPrice = Number(minPrice);
  }

  // Maximum price validation

  if (maxPrice !== undefined) {
    if (
      typeof maxPrice !== "string" ||
      !/^\d+(\.\d+)?$/.test(maxPrice) ||
      !Number.isFinite(Number(maxPrice))
    ) {
      throw new AppError("Invalid maximum price", 400);
    }

    filters.maxPrice = Number(maxPrice);
  }

  if (
    filters.minPrice !== undefined &&
    filters.maxPrice !== undefined &&
    filters.minPrice > filters.maxPrice
  ) {
    throw new AppError("Minimum price cannot exceed maximum price", 400);
  }

  // Stock filter

  if (inStock !== undefined) {
    if (!["true", "false"].includes(inStock)) {
      throw new AppError("Invalid inStock value", 400);
    }

    filters.inStock = inStock === "true";
  }

  // Sorting validation

  if (sortBy !== undefined) {
    const allowedColumns = ["id", "name", "price", "stock"];

    if (!allowedColumns.includes(sortBy)) {
      throw new AppError("Invalid sort column", 400);
    }

    filters.sortBy = sortBy;
  }

  if (!["asc", "desc"].includes(order)) {
    throw new AppError("Invalid sort order", 400);
  }

  filters.order = order;

  // Call asynchronous service

  const result = await productService.getAllProducts(
    pageNumber,
    limitNumber,
    filters
  );

  return res.status(200).json(result);
});

// Get product by ID

const getProductById = asyncHandler(async (req, res) => {
  const id = validateProductId(req.params.id);

  const product = await productService.getProductById(id);

  return res.status(200).json(product);
});

// Create product

const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.body);

  return res.status(201).json(product);
});

// Update product

const updateProduct = asyncHandler(async (req, res) => {
  const id = validateProductId(req.params.id);

  const product = await productService.updateProduct(id, req.body);

  return res.status(200).json(product);
});

// Delete product

const deleteProduct = asyncHandler(async (req, res) => {
  const id = validateProductId(req.params.id);

  await productService.deleteProduct(id);

  return res.status(204).send();
});

// Export products

const exportProducts = asyncHandler(async (req, res, next) => {
  const filePath = await productService.exportProducts();

  res.download(filePath, "products.json", (error) => {
    deleteFile(filePath).catch((cleanupError) => {
      console.error("File cleanup failed:", cleanupError);
    });

    if (error) {
      return next(error);
    }
  });
});

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  exportProducts,
};
