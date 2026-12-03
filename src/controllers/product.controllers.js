const getAllProducts = require('../services/product.service');
const AppError = require('../utils/AppError');

const getProducts = (req, res) => {
    const products = getAllProducts.getAllProducts();
    return res.status(200).json(products);
}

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