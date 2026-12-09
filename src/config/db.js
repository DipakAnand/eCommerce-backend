const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  max: Number(process.env.DB_POOL_MAX || 5),

  idleTimeoutMillis: 30000,

  connectionTimeoutMillis: 5000,
});

pool.on("error", (error) => {
  console.error("Unexpected database error:", error);
});

const connectDB = async () => {
  const result = await pool.query("SELECT current_database(), current_user");

  console.log("PostgreSQL connected successfully");

  console.log(result.rows[0]);
};

module.exports = {
  pool,
  connectDB,
};
