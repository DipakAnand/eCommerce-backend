const getRepo = require("../repositories/product.repository");
const AppError = require("../utils/AppError");
const { exportToJson } = require("../utils/file.utils");
const { randomUUID } = require("node:crypto");
const getAllProducts = (page = 1, limit = 10, filters = {}) => {
  const offset = (page - 1) * limit;

  const { items, totalItems } = getRepo.findAll(offset, limit, filters);

  const totalPages = Math.ceil(totalItems / limit);

  return {
    items,
    pagination: {
      page,
      limit,
      totalItems,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
};

let nextId = 4;

const createProduct = (data) => {
  const product = {
    id: nextId++,
    name: data.name,
    price: data.price,
    stock: data.stock,
  };
  return getRepo.create(product);
};

const getProductById = async (id) => {
  const product = await getRepo.findById(id);

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  return product;
};

const updateProduct = (id, data) => {
  const updatedProduct = getRepo.update(id, data);

  if (!updatedProduct) {
    throw new Error("Product not found", 404);
  }

  return updatedProduct;
};

const deleteProduct = (id) => {
  const deleted = getRepo.remove(id);

  if (!deleted) {
    throw new Error("Product not found", 404);
  }

  return deleted;
};
const exportProducts = async () => {
  const products = getRepo.findAllForExport();

  const fileName = `products-${randomUUID()}.json`;

  const filePath = await exportToJson(fileName, products);

  return filePath;
};

module.exports = {
  getAllProducts,
  createProduct,
  getProductById,
  updateProduct,
  deleteProduct,
  exportProducts
};
