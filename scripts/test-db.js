const { pool } = require("../src/config/db");

const productRepository = require("../src/repositories/product.pg.repository");

const testDatabase = async () => {
  try {
    // Test 1: Get all products

    console.log("\n1. All products:");

    const products = await productRepository.findAll();

    console.table(products.items);

    console.log("Total products:", products.totalItems);

    // Test 2: Get product by ID

    console.log("\n2. Product by ID:");

    const product = await productRepository.findById(1);

    console.log(product);

    // Test 3: Filtering and sorting

    console.log("\n3. Filtered products:");

    const filtered = await productRepository.findAll(0, 10, {
      minPrice: 2000,
      maxPrice: 30000,
      inStock: true,
      sortBy: "price",
      order: "asc",
    });

    console.table(filtered.items);

    // Test 4: Pagination

    console.log("\n4. Pagination:");

    const paginated = await productRepository.findAll(0, 2);

    console.table(paginated.items);

    console.log("Total products:", paginated.totalItems);

    // Test 5: Search

    console.log("\n5. Search:");

    const searched = await productRepository.findAll(0, 10, {
      search: "mobile",
    });

    console.table(searched.items);

    // Test 6: Nonexistent product

    console.log("\n6. Product not found:");

    const missing = await productRepository.findById(999);

    console.log(missing);
  } catch (error) {
    console.error("Repository test failed:", error.message);

    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

testDatabase();
