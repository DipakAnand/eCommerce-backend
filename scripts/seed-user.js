const { pool } = require("../src/config/db");

const bcrypt = require("bcryptjs");

const { randomBytes } = require("node:crypto");

const seedUser = async () => {
  try {
    const name = "Development Customer";

    const email = "customer@example.com";

    const password = randomBytes(32).toString("hex");

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO users (
                name,
                email,
                password_hash,
                role
            )
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (email) DO NOTHING
            RETURNING id, name, email, role`,
      [name, email, passwordHash, "CUSTOMER"]
    );

    if (result.rowCount === 0) {
      console.log("Development customer already exists");
    } else {
      console.log("Customer created successfully");
    }

    const customer = await pool.query(
      `SELECT id, name, email, role
             FROM users
             WHERE email = $1`,
      [email]
    );

    console.table(customer.rows);
  } catch (error) {
    console.error("Customer creation failed:", error.message);

    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

seedUser();
