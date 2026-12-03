const getAllProducts = require('../services/product.service');
const AppError = require('../utils/AppError');

const getProducts = (req, res) => {

    const {
    page = "1",
    limit = "10",
    search,
    minPrice,
    maxPrice,
    inStock
} = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
        typeof page !== "string" ||
        !/^\d+$/.test(page) ||
        !Number.isSafeInteger(pageNumber) ||
        pageNumber < 1
    ) {
        throw new AppError("Invalid page number", 400);
    }

    if (
        typeof limit !== "string" ||
        !/^\d+$/.test(limit) ||
        !Number.isSafeInteger(limitNumber) ||
        limitNumber < 1 ||
        limitNumber > 100
    ) {
        throw new AppError(
            "Limit must be an integer between 1 and 100",
            400
        );
    }

    const products = getAllProducts.getAllProducts(
        pageNumber,
        limitNumber
    );

    return res.status(200).json(products);
};

const createProduct = (req,res) => {
    const product = getAllProducts.createProduct(req.body);
    return res.status(201).json(product);
}

const getProductById = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        throw new AppError("Invalid product ID", 400);
    }

    const product = getAllProducts.getProductById(id);

    return res.status(200).json(product);
};

const updateProduct = (req, res) => { 
    const id = Number(req.params.id);
    if(!Number.isSafeInteger(id) || id <= 0){
        throw new AppError("Invalid product ID", 400);
    }
    const updateProduct = getAllProducts.updateProduct(id, req.body);
    return res.status(200).json(updateProduct);
}

const deleteProduct = (req, res) => { 
    
    const id = Number(req.params.id);
    if(!Number.isSafeInteger(id) || id <= 0){
        throw new AppError("Invalid product ID", 400);
    }
    getAllProducts.deleteProduct(id);
    return res.status(204).send();
}
module.exports = {
    getProducts,
    createProduct,
    getProductById,
    updateProduct,
    deleteProduct
}