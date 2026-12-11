const paymentService = require("../services/payment.service");

const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

// const cart = await cartService.getCart(req.user.id);

const makePayment = asyncHandler(async (req, res) => {
  const { orderId } = req.body || {};

  const idempotencyKey = req.get("Idempotency-Key");

  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (typeof orderId !== "string" || !uuidRegex.test(orderId)) {
    throw new AppError("Invalid order ID", 400);
  }

  if (
    !idempotencyKey ||
    !idempotencyKey.trim() ||
    idempotencyKey.length > 255
  ) {
    throw new AppError("Valid Idempotency-Key header is required", 400);
  }

  const result = await paymentService.makePayment(
    req.user.id,
    orderId.toLowerCase(),
    idempotencyKey
  );

  res.status(result.replayed ? 200 : 201).json({
    success: true,
    message: result.replayed
      ? "Payment already processed"
      : "Payment successful",
    data: result.payment,
  });
});

module.exports = {
  makePayment,
};
