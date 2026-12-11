const AppError = require("../utils/AppError");

const { withTransaction } = require("../utils/transaction.utils");

const makePayment = async (customerId, orderId, idempotencyKey) => {
  return withTransaction(async (client) => {
    // 1. Lock the order and verify ownership
    const orderResult = await client.query(
      `SELECT id, total_price, status
             FROM orders
             WHERE id = $1 AND user_id = $2
             FOR UPDATE`,
      [orderId, customerId]
    );

    const order = orderResult.rows[0];

    if (!order) {
      throw new AppError("Order not found", 404);
    }

    // 2. Check whether this request was processed
    const existingResult = await client.query(
      `SELECT *
             FROM payments
             WHERE idempotency_key = $1`,
      [idempotencyKey]
    );

    const existingPayment = existingResult.rows[0];

    if (existingPayment) {
      if (existingPayment.order_id !== orderId) {
        throw new AppError("Idempotency key already used", 409);
      }

      return {
        payment: existingPayment,
        replayed: true,
      };
    }

    // 3. Validate order status
    if (order.status !== "PLACED") {
      throw new AppError("Order is not eligible for payment", 409);
    }

    // 4. Simulate successful payment
    const paymentResult = await client.query(
      `INSERT INTO payments (
                order_id,
                amount,
                status,
                idempotency_key
             )
             VALUES ($1, $2, 'SUCCESS', $3)
             ON CONFLICT DO NOTHING
             RETURNING *`,
      [orderId, order.total_price, idempotencyKey]
    );

    const payment = paymentResult.rows[0];

    if (!payment) {
      throw new AppError("Payment already exists or key is in use", 409);
    }

    // 5. Confirm the order
    await client.query(
      `UPDATE orders
             SET status = 'CONFIRMED'
             WHERE id = $1`,
      [orderId]
    );

    return {
      payment,
      replayed: false,
    };
  });
};

module.exports = {
  makePayment,
};
