const authService = require("../services/auth.service");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body || {};

  if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
    throw new AppError("Invalid name", 400);
  }

  if (
    typeof email !== "string" ||
    email.trim().length > 255 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    throw new AppError("Invalid email", 400);
  }

  if (
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new AppError(
      "Password must be at least 8 characters and at most 72 bytes",
      400
    );
  }

  const user = await authService.register(
    name.trim(),
    email.trim().toLowerCase(),
    password
  );

  res.status(201).json({
    success: true,
    data: user,
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  if (
    typeof email !== "string" ||
    !email.trim() ||
    email.trim().length > 255 ||
    typeof password !== "string" ||
    !password ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new AppError("Invalid credentials", 400);
  }

  const result = await authService.login(email.trim().toLowerCase(), password);

  res.status(200).json({
    success: true,
    data: result,
  });
});

const getRefreshToken = (req) => {
  const { refreshToken } = req.body || {};

  if (
    typeof refreshToken !== "string" ||
    !/^[0-9a-f]{64}$/.test(refreshToken)
  ) {
    throw new AppError("Invalid refresh token", 400);
  }

  return refreshToken;
};

const refresh = asyncHandler(async (req, res) => {
  const tokens = await authService.refresh(getRefreshToken(req));

  res.status(200).json({
    success: true,
    data: tokens,
  });
});

const logout = asyncHandler(async (req, res) => {
  await authService.logout(getRefreshToken(req));

  res.status(204).send();
});

const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: req.user,
  });
});

module.exports = {
  register,
  login,
  refresh,
  logout,
  getProfile,
};
