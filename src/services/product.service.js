const { getCache, setCache, deleteCache } = require("../utils/cache.utils");
const productRepository = require("../repositories/product.pg.repository");

const AppError = require("../utils/AppError");

const { exportToJson } = require("../utils/file.utils");

const { randomUUID } = require("node:crypto");

const eventBus = require("../events/eventBus");

const getAllProducts = async (page = 1, limit = 10, filters = {}) => {
  const offset = (page - 1) * limit;

  const { items, totalItems } = await productRepository.findAll(
    offset,
    limit,
    filters
  );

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

const createProduct = async (data) => {
  const product = await productRepository.create({
    name: data.name,
    price: data.price,
    stock: data.stock,
  });

  return product;
};

const getProductById = async (id) => {
  const cacheKey = `product:${id}`;

  const cachedProduct = await getCache(cacheKey);

  if (cachedProduct !== null) {
    console.log("CACHE HIT:", cacheKey);
    return cachedProduct;
  }

  console.log("CACHE MISS:", cacheKey);

  const product = await productRepository.findById(id);

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  await setCache(cacheKey, product);

  return product;
};

const updateProduct = async (id, data) => {
  const product = await productRepository.update(id, data);

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  await deleteCache(`product:${id}`);

  console.log("CACHE INVALIDATED:", `product:${id}`);

  return product;
};

const deleteProduct = async (id) => {
  try {
    const deleted = await productRepository.remove(id);

    if (!deleted) {
      throw new AppError("Product not found", 404);
    }

    await deleteCache(`product:${id}`);

    console.log("CACHE INVALIDATED:", `product:${id}`);
  } catch (error) {
    if (error.code === "23503") {
      throw new AppError("Product is associated with existing records", 409);
    }

    throw error;
  }
};

const exportProducts = async () => {
  const products = await productRepository.findAllForExport();

  const fileName = `products-${randomUUID()}.json`;

  const filePath = await exportToJson(fileName, products);

  eventBus.emit("products:exported", {
    totalProducts: products.length,
    exportedAt: new Date().toISOString(),
  });

  return filePath;
};

module.exports = {
  getAllProducts,
  createProduct,
  getProductById,
  updateProduct,
  deleteProduct,
  exportProducts,
};
