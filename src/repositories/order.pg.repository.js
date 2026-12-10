const { pool } = require("../config/db");

// Lock customer's cart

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

// Retrieve cart items and lock inventory

const getCheckoutItems = async (client, cartId) => {
  const result = await client.query(
    `SELECT
            p.id AS "productId",
            p.name,
            p.price,
            p.stock,
            ci.quantity,
            (p.price * ci.quantity) AS subtotal
         FROM cart_items ci
         INNER JOIN products p
            ON ci.product_id = p.id
         WHERE ci.cart_id = $1
         ORDER BY p.id
         FOR UPDATE OF p, ci`,
    [cartId]
  );

  return result.rows;
};

// Create order

const createOrder = async (client, customerId, totalPrice) => {
  const result = await client.query(
    `INSERT INTO orders (
            user_id,
            total_price,
            status
         )
         VALUES ($1, $2, 'PLACED')
         RETURNING
            id,
            user_id AS "customerId",
            total_price AS "totalPrice",
            status,
            created_at AS "createdAt"`,
    [customerId, totalPrice]
  );

  return result.rows[0];
};

// Save historical product details

const createOrderItem = async (client, orderId, item) => {
  const result = await client.query(
    `INSERT INTO order_items (
            order_id,
            product_id,
            product_name,
            unit_price,
            quantity
         )
         VALUES ($1, $2, $3, $4, $5)
         RETURNING
            product_id AS "productId",
            product_name AS name,
            unit_price AS price,
            quantity,
            subtotal`,
    [orderId, item.productId, item.name, item.price, item.quantity]
  );

  return result.rows[0];
};

// Deduct inventory safely

const deductStock = async (client, productId, quantity) => {
  const result = await client.query(
    `UPDATE products
         SET stock = stock - $2,
             updated_at = NOW()
         WHERE id = $1
           AND stock >= $2
         RETURNING id, stock`,
    [productId, quantity]
  );

  return result.rows[0] || null;
};

// Clear cart after checkout

const clearCart = async (client, cartId) => {
  const result = await client.query(
    `DELETE FROM cart_items
         WHERE cart_id = $1`,
    [cartId]
  );

  return result.rowCount;
};

// Retrieve all orders for a customer

const findByCustomerId = async (customerId) => {
  const result = await pool.query(
    `SELECT
            id,
            user_id AS "customerId",
            total_price AS "totalPrice",
            status,
            created_at AS "createdAt",
            cancelled_at AS "cancelledAt"
         FROM orders
         WHERE user_id = $1
         ORDER BY created_at DESC, id`,
    [customerId]
  );

  return result.rows;
};

// Retrieve a specific order

const findById = async (customerId, orderId) => {
  const result = await pool.query(
    `SELECT
            id,
            user_id AS "customerId",
            total_price AS "totalPrice",
            status,
            created_at AS "createdAt",
            cancelled_at AS "cancelledAt"
         FROM orders
         WHERE id = $1
           AND user_id = $2`,
    [orderId, customerId]
  );

  return result.rows[0] || null;
};

// Retrieve order items

const findOrderItems = async (orderId, db = pool) => {
  const result = await db.query(
    `SELECT
            product_id AS "productId",
            product_name AS name,
            unit_price AS price,
            quantity,
            subtotal
         FROM order_items
         WHERE order_id = $1
         ORDER BY product_id`,
    [orderId]
  );

  return result.rows;
};

// Lock order before cancellation

const lockOrder = async (client, customerId, orderId) => {
  const result = await client.query(
    `SELECT
            id,
            user_id AS "customerId",
            total_price AS "totalPrice",
            status,
            created_at AS "createdAt",
            cancelled_at AS "cancelledAt"
         FROM orders
         WHERE id = $1
           AND user_id = $2
         FOR UPDATE`,
    [orderId, customerId]
  );

  return result.rows[0] || null;
};

// Restore inventory after cancellation

const restoreStock = async (client, productId, quantity) => {
  const result = await client.query(
    `UPDATE products
         SET stock = stock + $2,
             updated_at = NOW()
         WHERE id = $1
         RETURNING id, stock`,
    [productId, quantity]
  );

  return result.rows[0] || null;
};

// Mark order as cancelled

const cancelOrder = async (client, orderId) => {
  const result = await client.query(
    `UPDATE orders
         SET status = 'CANCELLED',
             cancelled_at = NOW()
         WHERE id = $1
           AND status = 'PLACED'
         RETURNING
            id,
            user_id AS "customerId",
            total_price AS "totalPrice",
            status,
            created_at AS "createdAt",
            cancelled_at AS "cancelledAt"`,
    [orderId]
  );

  return result.rows[0] || null;
};

module.exports = {
  lockCart,
  getCheckoutItems,
  createOrder,
  createOrderItem,
  deductStock,
  clearCart,
  findByCustomerId,
  findById,
  findOrderItems,
  lockOrder,
  restoreStock,
  cancelOrder,
};
