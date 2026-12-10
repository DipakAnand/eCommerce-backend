const express = require('express');
const productsRoute = require('./routes/products.route');
const cartRoutes = require("./routes/cart.route");
const orderRoutes = require("./routes/order.route");
const errorHandler = require("./middleware/error.middleware");
require("./events/product.events");
const app = express();
app.use(express.json());
app.use("/products", productsRoute);
app.use("/cart", cartRoutes);
app.use("/orders", orderRoutes);
app.use(errorHandler);

module.exports = app;
