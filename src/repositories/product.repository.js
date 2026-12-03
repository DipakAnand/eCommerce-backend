const products = require('../data/products');

const findAll = () => {
    console.log("Map:", products);
    console.log("Map size:", products.size);

    return Array.from(products.values());
}

const create = () => {
    products.set(products.id, products);
    return products;
}
const findById = (id) => {
    return products.get(id);
};

const update = (id, data) => {
    const existingProduct = products.get(id);
    if (!existingProduct) {
        return null;
    }
    const updatedProduct = {
        ...existingProduct,
        ...data,
        id:existingProduct.id
    }

    products.set(id, updatedProduct);
    
    return updatedProduct;

}

const remove = (id) => {
    return products.delete(id);
}

module.exports = {findAll, create, findById, update, remove}