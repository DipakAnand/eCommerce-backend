const { pool } = require("../config/db");

const { withTransaction } = require("../utils/transaction.utils");

// Create cart if required

const getOrCreateCart = async (customerId, db = pool) => {
  const result = await db.query(
    `INSERT INTO carts (user_id)
         VALUES ($1)
         ON CONFLICT (user_id)
         DO UPDATE SET user_id = EXCLUDED.user_id
         RETURNING id`,
    [customerId]
  );

  return result.rows[0].id;
};

// Lock existing cart

const lockCart = async (client, customerId) => {
  const result = await client.query(
    `SELECT id
         FROM carts
         WHERE user_id = $1
         FOR UPDATE`,
    [customerId]
  );

  return result.rows[0] || null;
};

// Retrieve cart

const getCart = async (customerId) => {
  const result = await pool.query(
    `SELECT
            p.id AS "productId",
            p.name,
            p.price,
            ci.quantity,
            p.stock,
            (p.price * ci.quantity) AS subtotal
         FROM carts c
         INNER JOIN cart_items ci
            ON c.id = ci.cart_id
         INNER JOIN products p
            ON ci.product_id = p.id
         WHERE c.user_id = $1
         ORDER BY p.id`,
    [customerId]
  );

  return result.rows.map((item) => ({
    productId: item.productId,
    name: item.name,
    price: Number(item.price),
    quantity: item.quantity,
    stock: item.stock,
    subtotal: Number(item.subtotal),
  }));
};

// Add item safely

const addItem = async (customerId, productId, quantity) => {
  return withTransaction(async (client) => {
    const cartId = await getOrCreateCart(customerId, client);

    await lockCart(client, customerId);

    const result = await client.query(
      `INSERT INTO cart_items (
                cart_id,
                product_id,
                quantity
             )
             SELECT $1, p.id, $3
             FROM products p
             WHERE p.id = $2
               AND p.stock >= $3
             ON CONFLICT (cart_id, product_id)
             DO UPDATE SET
                quantity =
                    cart_items.quantity +
                    EXCLUDED.quantity
             WHERE
                cart_items.quantity::BIGINT +
                EXCLUDED.quantity <= (
                    SELECT stock
                    FROM products
                    WHERE id = $2
                )
             RETURNING product_id, quantity`,
      [cartId, productId, quantity]
    );

    return result.rows[0] || null;
  });
};

// Update item safely

const updateItem = async (customerId, productId, quantity) => {
  return withTransaction(async (client) => {
    const cart = await lockCart(client, customerId);

    if (!cart) {
      return null;
    }

    const result = await client.query(
      `UPDATE cart_items ci
             SET quantity = $3
             FROM products p
             WHERE ci.cart_id = $1
               AND ci.product_id = $2
               AND ci.product_id = p.id
               AND p.stock >= $3
             RETURNING ci.product_id, ci.quantity`,
      [cart.id, productId, quantity]
    );

    return result.rows[0] || null;
  });
};

// Remove item safely

const removeItem = async (customerId, productId) => {
  return withTransaction(async (client) => {
    const cart = await lockCart(client, customerId);

    if (!cart) {
      return false;
    }

    const result = await client.query(
      `DELETE FROM cart_items
             WHERE cart_id = $1
               AND product_id = $2`,
      [cart.id, productId]
    );

    return result.rowCount > 0;
  });
};

// Clear cart safely

const clearCart = async (customerId) => {
  return withTransaction(async (client) => {
    const cart = await lockCart(client, customerId);

    if (!cart) {
      return 0;
    }

    const result = await client.query(
      `DELETE FROM cart_items
             WHERE cart_id = $1`,
      [cart.id]
    );

    return result.rowCount;
  });
};

module.exports = {
  getOrCreateCart,
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart,
};
