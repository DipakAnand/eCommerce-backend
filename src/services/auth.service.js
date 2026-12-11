const bcrypt = require("bcryptjs");

const authRepository = require("../repositories/auth.repository");

const AppError = require("../utils/AppError");

const { withTransaction } = require("../utils/transaction.utils");

const {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
} = require("../utils/token.utils");

const issueTokens = async (user, db) => {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken();

  const days = Number(process.env.REFRESH_TOKEN_DAYS || 7);

  const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

  await authRepository.saveRefreshToken(
    user.id,
    hashToken(refreshToken),
    expiresAt,
    db
  );

  return {
    accessToken,
    refreshToken,
  };
};

const register = async (name, email, password) => {
  const passwordHash = await bcrypt.hash(password, 12);

  try {
    return await authRepository.createUser(name, email, passwordHash);
  } catch (error) {
    if (error.code === "23505") {
      throw new AppError("Email already registered", 409);
    }

    throw error;
  }
};

const login = async (email, password) => {
  const user = await authRepository.findByEmail(email);

  if (!user) {
    throw new AppError("Invalid credentials", 401);
  }

  const isValid = await bcrypt.compare(password, user.password_hash);

  if (!isValid) {
    throw new AppError("Invalid credentials", 401);
  }

  const tokens = await issueTokens(user);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    ...tokens,
  };
};

const refresh = async (refreshToken) => {
  return withTransaction(async (client) => {
    const session = await authRepository.consumeRefreshToken(
      client,
      hashToken(refreshToken)
    );

    if (!session) {
      throw new AppError("Invalid or expired refresh token", 401);
    }

    const user = await authRepository.findById(session.user_id, client);

    if (!user) {
      throw new AppError("Invalid session", 401);
    }

    return issueTokens(user, client);
  });
};

const logout = async (refreshToken) => {
  await authRepository.revokeRefreshToken(hashToken(refreshToken));
};

module.exports = {
  register,
  login,
  refresh,
  logout,
};
