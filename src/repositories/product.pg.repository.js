const { pool } = require("../config/db");

const mapProduct = (product) => {
  if (!product) return null;

  return {
    id: product.id,
    name: product.name,
    price: Number(product.price),
    stock: product.stock,
  };
};

const findAll = async (offset = 0, limit = 10, filters = {}) => {
  const conditions = [];
  const values = [];

  const {
    search,
    minPrice,
    maxPrice,
    inStock,
    sortBy,
    order = "asc",
  } = filters;

  if (search) {
    values.push(`%${search}%`);

    conditions.push(`name ILIKE $${values.length}`);
  }

  if (minPrice !== undefined) {
    values.push(minPrice);

    conditions.push(`price >= $${values.length}`);
  }

  if (maxPrice !== undefined) {
    values.push(maxPrice);

    conditions.push(`price <= $${values.length}`);
  }

  if (inStock !== undefined) {
    conditions.push(inStock ? "stock > 0" : "stock = 0");
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const allowedSortColumns = ["id", "name", "price", "stock"];

  const sortColumn = allowedSortColumns.includes(sortBy) ? sortBy : "id";

  const sortOrder = order === "desc" ? "DESC" : "ASC";

  const countResult = await pool.query(
    `SELECT COUNT(*) AS total
         FROM products
         ${whereClause}`,
    values
  );

  const queryValues = [...values, limit, offset];

  const result = await pool.query(
    `SELECT id, name, price, stock
         FROM products
         ${whereClause}
         ORDER BY ${sortColumn} ${sortOrder}, id ASC
         LIMIT $${values.length + 1}
         OFFSET $${values.length + 2}`,
    queryValues
  );

  return {
    items: result.rows.map(mapProduct),
    totalItems: Number(countResult.rows[0].total),
  };
};

const findById = async (id) => {
  const result = await pool.query(
    `SELECT id, name, price, stock
         FROM products
         WHERE id = $1`,
    [id]
  );

  return mapProduct(result.rows[0]);
};

const create = async (product) => {
  const { name, price, stock } = product;

  const result = await pool.query(
    `INSERT INTO products (name, price, stock)
         VALUES ($1, $2, $3)
         RETURNING id, name, price, stock`,
    [name, price, stock]
  );

  return mapProduct(result.rows[0]);
};

const update = async (id, data) => {
  const allowedFields = ["name", "price", "stock"];

  const fields = Object.keys(data).filter((field) =>
    allowedFields.includes(field)
  );

  if (fields.length === 0) {
    return findById(id);
  }

  const values = fields.map((field) => data[field]);

  const setClause = fields
    .map((field, index) => `${field} = $${index + 1}`)
    .join(", ");

  values.push(id);

  const result = await pool.query(
    `UPDATE products
         SET ${setClause},
             updated_at = NOW()
         WHERE id = $${values.length}
         RETURNING id, name, price, stock`,
    values
  );

  return mapProduct(result.rows[0]);
};

const remove = async (id) => {
  const result = await pool.query(
    `DELETE FROM products
         WHERE id = $1`,
    [id]
  );

  return result.rowCount > 0;
};

const findAllForExport = async () => {
  const result = await pool.query(
    `SELECT id, name, price, stock
         FROM products
         ORDER BY id`
  );

  return result.rows.map(mapProduct);
};

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
  findAllForExport,
};
