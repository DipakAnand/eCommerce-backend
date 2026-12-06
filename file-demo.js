const fs = require("node:fs/promises");
const path = require("node:path");

const readProducts = async () => {
    try {
        const filePath = path.join(
            __dirname,
            "products.json"
        );

        const data = await fs.readFile(filePath, "utf8");

        const products = JSON.parse(data);

        console.log(products);

    } catch (error) {
        console.log(error.message);
    }
};

readProducts();