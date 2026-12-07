const products = require("../data/products");

const findAllForExport = () => {
  return Array.from(products.values());
};
const findAll = (offset = 0, limit = 10, filters = {}) => {
  let allProducts = Array.from(products.values());

  const {
    search,
    minPrice,
    maxPrice,
    inStock,
    sortBy,
    order = "asc",
  } = filters;

  if (search) {
    allProducts = allProducts.filter((product) =>
      product.name.toLowerCase().includes(search.toLowerCase())
    );
  }

  if (minPrice !== undefined) {
    allProducts = allProducts.filter((product) => product.price >= minPrice);
  }

  if (maxPrice !== undefined) {
    allProducts = allProducts.filter((product) => product.price <= maxPrice);
  }

  if (inStock !== undefined) {
    allProducts = allProducts.filter((product) =>
      inStock ? product.stock > 0 : product.stock === 0
    );
  }

  if (sortBy) {
    allProducts.sort((a, b) => {
      let result;

      if (sortBy === "name") {
        result = a.name.localeCompare(b.name);
      } else {
        result = a[sortBy] - b[sortBy];
      }

      return order === "desc" ? -result : result;
    });
  }

  return {
    items: allProducts.slice(offset, offset + limit),
    totalItems: allProducts.length,
  };
};

const create = () => {
  products.set(products.id, products);
  return products;
};
const findById = (id) => {
  return products.get(id);
};

const update = (id, data) => {
  const existingProduct = products.get(id);
  if (!existingProduct) {
    return null;
  }
  const updatedProduct = {
    ...existingProduct,
    ...data,
    id: existingProduct.id,
  };

  products.set(id, updatedProduct);

  return updatedProduct;
};

const remove = (id) => {
  return products.delete(id);
};
const findByIdSync = (id) => {
  return products.get(id);
};
module.exports = {
  findAllForExport,
  findAll,
  create,
  findById,
  update,
  remove,
  findByIdSync
};
