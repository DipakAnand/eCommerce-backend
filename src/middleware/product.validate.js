const AppError = require("../utils/AppError");

const validateProduct = (req, res, next) => {

    const { name, price, stock } = req.body || {};

    if (typeof name !== "string" || !name.trim()) {
        return next(
            console.log(req.body),
            new AppError("Product name is required", 400)
        );
    }

    if (!Number.isFinite(price) || price <= 0) {
        return next(
            new AppError("Price must be a positive number", 400)
        );
    }

    if (!Number.isInteger(stock) || stock < 0) {
        return next(
            new AppError("Stock must be a non-negative integer", 400)
        );
    }

    if (!Number.isFinite(price) || price <= 0) {
        return next(
            new AppError("Price must be a positive number", 400)
        );
    }

    next();
};
const validateUpdateProduct = (req, res, next) => {

    const data = req.body;

    if (!data || typeof data !== "object" ||
        Array.isArray(data)) {
        return next(new AppError("Invalid request body", 400));
    }

    const allowedFields = ["name", "price", "stock"];

    const fields = Object.keys(data);

    if (fields.length === 0) {
        return next(new AppError("No fields to update", 400));
    }

    const isValidUpdate = fields.every(
        field => allowedFields.includes(field)
    );

    if (!isValidUpdate) {
        return next(new AppError("Invalid update fields", 400));
    }

    if ("name" in data) {
        if (typeof data.name !== "string" || !data.name.trim()) {
            return next(new AppError("Invalid product name", 400));
        }
    }

    if ("price" in data) {
        if (!Number.isFinite(data.price) || data.price <= 0) {
            return next(new AppError("Invalid product price", 400));
        }
    }

    if ("stock" in data) {
        if (!Number.isInteger(data.stock) || data.stock < 0) {
            return next(new AppError("Invalid product stock", 400));
        }
    }

    next();
};
module.exports = {
    validateProduct, validateUpdateProduct
};