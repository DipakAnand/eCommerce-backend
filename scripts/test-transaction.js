const { pool } = require("../src/config/db");

const { withTransaction } = require("../src/utils/transaction.utils");

const testTransaction = async () => {
  try {
    console.log("TEST 1: Successful transaction");

    const result = await withTransaction(async (client) => {
      const response = await client.query("SELECT 10 + 20 AS total");

      return response.rows[0];
    });

    console.log("Transaction committed:", result);

    console.log("\nTEST 2: Failed transaction");

    try {
      await withTransaction(async (client) => {
        await client.query(`
                    CREATE TEMP TABLE transaction_test (
                        quantity INTEGER CHECK (quantity > 0)
                    )
                `);

        await client.query(`
                    INSERT INTO transaction_test (quantity)
                    VALUES (10)
                `);

        console.log("First insert successful");

        await client.query(`
                    INSERT INTO transaction_test (quantity)
                    VALUES (-5)
                `);
      });

      throw new Error("Expected transaction to fail");
    } catch (error) {
      if (error.code !== "23514") {
        throw error;
      }

      console.log("Transaction failed as expected:", error.code);
    }

    console.log("\nTEST 3: Connection pool health");

    const health = await pool.query("SELECT 1 AS healthy");

    console.log(health.rows[0]);

    console.log("\nAll transaction tests completed");
  } catch (error) {
    console.error("Test failed:", error.message);

    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

testTransaction();
