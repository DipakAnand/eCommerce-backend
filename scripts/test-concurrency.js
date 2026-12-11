const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");

const { pool } = require("../src/config/db");

const { withTransaction } = require("../src/utils/transaction.utils");

const orderService = require("../src/services/order.pg.service");

const runTests = async () => {
  const testId = randomUUID();

  const userIds = [];
  let productId;

  try {
    // Create isolated test data
    for (let i = 1; i <= 2; i++) {
      const result = await pool.query(
        `INSERT INTO users
                    (name, email, password_hash)
                 VALUES ($1, $2, $3)
                 RETURNING id`,
        [
          `Concurrency Test ${i}`,
          `${testId}-${i}@example.test`,
          "TEST_ONLY_NOT_A_VALID_HASH",
        ]
      );

      userIds.push(result.rows[0].id);
    }

    const product = await pool.query(
      `INSERT INTO products (name, price, stock)
             VALUES ($1, $2, $3)
             RETURNING id`,
      [`Test Laptop ${testId}`, 55000, 10]
    );

    productId = product.rows[0].id;

    const getStock = async () => {
      const result = await pool.query(
        "SELECT stock FROM products WHERE id = $1",
        [productId]
      );

      return result.rows[0].stock;
    };

    // TEST 1: Application-level rollback
    console.log("\nTEST 1: Application rollback");

    await assert.rejects(
      withTransaction(async (client) => {
        await client.query(
          `UPDATE products
                     SET stock = stock - 3
                     WHERE id = $1`,
          [productId]
        );

        throw new Error("Simulated application failure");
      }),
      /Simulated application failure/
    );

    assert.equal(await getStock(), 10);

    console.log("PASS: Stock restored to 10");

    // Prepare two independent shopping carts
    for (const userId of userIds) {
      const cart = await pool.query(
        `INSERT INTO carts (user_id)
                 VALUES ($1)
                 RETURNING id`,
        [userId]
      );

      await pool.query(
        `INSERT INTO cart_items
                    (cart_id, product_id, quantity)
                 VALUES ($1, $2, $3)`,
        [cart.rows[0].id, productId, 8]
      );
    }

    // TEST 2: Concurrent checkout
    console.log("\nTEST 2: Concurrent checkout");

    const checkoutResults = await Promise.allSettled(
      userIds.map((userId) => orderService.placeOrder(userId))
    );

    const successfulOrders = checkoutResults.filter(
      (result) => result.status === "fulfilled"
    );

    const failedOrders = checkoutResults.filter(
      (result) => result.status === "rejected"
    );

    assert.equal(successfulOrders.length, 1);
    assert.equal(failedOrders.length, 1);

    assert.equal(failedOrders[0].reason.statusCode, 409);

    assert.equal(await getStock(), 2);

    const order = successfulOrders[0].value;

    console.log("PASS: One checkout succeeded");
    console.log("PASS: One checkout rejected");
    console.log("PASS: Remaining stock is 2");

    // TEST 3: Concurrent cancellation
    console.log("\nTEST 3: Concurrent cancellation");

    const cancellationResults = await Promise.allSettled([
      orderService.cancelOrder(order.customerId, order.id),
      orderService.cancelOrder(order.customerId, order.id),
    ]);

    const successfulCancellations = cancellationResults.filter(
      (result) => result.status === "fulfilled"
    );

    const failedCancellations = cancellationResults.filter(
      (result) => result.status === "rejected"
    );

    assert.equal(successfulCancellations.length, 1);
    assert.equal(failedCancellations.length, 1);

    assert.equal(failedCancellations[0].reason.statusCode, 409);

    assert.equal(await getStock(), 10);

    const savedOrder = await orderService.getOrderById(
      order.customerId,
      order.id
    );

    assert.equal(savedOrder.status, "CANCELLED");

    console.log("PASS: One cancellation succeeded");
    console.log("PASS: Duplicate cancellation rejected");
    console.log("PASS: Stock restored to 10");

    // TEST 4: Connection pool health
    console.log("\nTEST 4: Connection pool health");

    const health = await pool.query("SELECT 1 AS healthy");

    assert.equal(health.rows[0].healthy, 1);

    console.log("PASS: Database pool is healthy");

    console.log("\nALL TESTS PASSED");
  } finally {
    // Remove only records created by this test
    try {
      await withTransaction(async (client) => {
        await client.query(
          `DELETE FROM order_items
                     WHERE order_id IN (
                         SELECT id FROM orders
                         WHERE user_id = ANY($1::int[])
                     )`,
          [userIds]
        );

        await client.query(
          `DELETE FROM orders
                     WHERE user_id = ANY($1::int[])`,
          [userIds]
        );

        await client.query(
          `DELETE FROM carts
                     WHERE user_id = ANY($1::int[])`,
          [userIds]
        );

        await client.query(
          `DELETE FROM users
                     WHERE id = ANY($1::int[])`,
          [userIds]
        );

        if (productId) {
          await client.query("DELETE FROM products WHERE id = $1", [productId]);
        }
      });

      console.log("Test data cleaned up");
    } finally {
      await pool.end();
    }
  }
};

runTests().catch((error) => {
  console.error("TEST FAILED:", error);
  process.exitCode = 1;
});
