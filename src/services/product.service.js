const getRepo = require('../repositories/product.repository');

const getAllProducts = () => {
     return getRepo.findAll();
}

let nextId = 4;

const createProduct = (data) => {
    const product = {
        id: nextId++,
        name: data.name,
        price: data.price,
        stock: data.stock
    }
    return getRepo.create(product);
}

const getProductById = (id) => {
    const product = getRepo.findById(id);

    if (!product) {
        throw new AppError("Product not found", 404);
    }

    return product;
};

const updateProduct = (id,data) => {
    const updatedProduct = getRepo.update(id, data);

    if (!updatedProduct) {
        throw new Error("Product not found",404);
    }

    return updatedProduct;
}

const deleteProduct = (id) => {
    const deleted = getRepo.remove(id);

    if (!deleted) {
        throw new Error("Product not found",404);
    }

    return deleted;
}

module.exports = { getAllProducts, createProduct, getProductById,updateProduct, deleteProduct};