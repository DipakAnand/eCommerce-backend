const express = require('express');
const productsRoute = require('./routes/products.route');
const cartRoutes = require("./routes/cart.route");
const orderRoutes = require("./routes/order.route");
const errorHandler = require("./middleware/error.middleware");
const paymentRoutes = require("./routes/payment.route");
const authRoutes = require("./routes/auth.route");
require("./events/product.events");
const app = express();
app.use(express.json());
app.use("/products", productsRoute);
app.use("/cart", cartRoutes);
app.use("/orders", orderRoutes);
app.use("/payments", paymentRoutes);
app.use("/auth", authRoutes);
app.use(errorHandler);

module.exports = app;
