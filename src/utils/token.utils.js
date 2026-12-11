const jwt = require("jsonwebtoken");
const crypto = require("node:crypto");

const secret = process.env.JWT_ACCESS_SECRET;

if (!secret || secret.length < 64) {
  throw new Error("Secure JWT secret is required");
}

const generateAccessToken = (user) => {
  return jwt.sign(
    {
      sub: String(user.id),
      role: user.role,
    },
    secret,
    {
      algorithm: "HS256",
      expiresIn: process.env.JWT_ACCESS_EXPIRY || "15m",
      issuer: "ecommerce-api",
      audience: "ecommerce-client",
    }
  );
};

const verifyAccessToken = (token) => {
  return jwt.verify(token, secret, {
    algorithms: ["HS256"],
    issuer: "ecommerce-api",
    audience: "ecommerce-client",
  });
};

const generateRefreshToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

module.exports = {
  generateAccessToken,
  verifyAccessToken,
  generateRefreshToken,
  hashToken,
};
