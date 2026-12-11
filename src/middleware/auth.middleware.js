const AppError = require("../utils/AppError");

const { verifyAccessToken } = require("../utils/token.utils");

const authenticate = (req, res, next) => {
  const authorization = req.get("Authorization");

  const match = authorization?.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    return next(new AppError("Access token required", 401));
  }

  try {
    const decoded = verifyAccessToken(match[1]);

    const userId = Number(decoded.sub);

    if (!Number.isSafeInteger(userId) || userId <= 0 || userId > 2147483647) {
      throw new Error("Invalid token subject");
    }

    req.user = {
      id: userId,
      role: decoded.role,
    };

    next();
  } catch (error) {
    return next(new AppError("Invalid or expired access token", 401));
  }
};

module.exports = {
  authenticate,
};
