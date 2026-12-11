const { pool } = require("../config/db");

const createUser = async (name, email, passwordHash) => {
  const result = await pool.query(
    `INSERT INTO users
            (name, email, password_hash, role)
         VALUES ($1, $2, $3, 'CUSTOMER')
         RETURNING id, name, email, role`,
    [name, email, passwordHash]
  );

  return result.rows[0];
};

const findByEmail = async (email) => {
  const result = await pool.query(
    `SELECT id, name, email, password_hash, role
         FROM users
         WHERE email = $1`,
    [email]
  );

  return result.rows[0] || null;
};

const saveRefreshToken = async (userId, tokenHash, expiresAt, db = pool) => {
  await db.query(
    `INSERT INTO refresh_tokens
            (user_id, token_hash, expires_at)
         VALUES ($1, $2, $3)`,
    [userId, tokenHash, expiresAt]
  );
};

const consumeRefreshToken = async (client, tokenHash) => {
  const result = await client.query(
    `DELETE FROM refresh_tokens
         WHERE token_hash = $1
         AND expires_at > NOW()
         RETURNING user_id`,
    [tokenHash]
  );

  return result.rows[0] || null;
};

const findById = async (id, db = pool) => {
  const result = await db.query(
    `SELECT id, name, email, role
         FROM users
         WHERE id = $1`,
    [id]
  );

  return result.rows[0] || null;
};

const revokeRefreshToken = async (tokenHash) => {
  await pool.query(
    `DELETE FROM refresh_tokens
         WHERE token_hash = $1`,
    [tokenHash]
  );
};

module.exports = {
  createUser,
  findByEmail,
  saveRefreshToken,
  consumeRefreshToken,
  findById,
  revokeRefreshToken,
};
