const getProduct = (id) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (id === 1) {
        resolve({
          id: 1,
          name: "Laptop",
          price: 55000,
        });
      } else {
        reject(new Error("Product not found"));
      }
    }, 2000);
  });
};
const fetchProduct = async (id) => {
  try {
    const product = await getProduct(id);
    console.log(product);
  } catch (error) {
    console.log(error.message);
  } finally {
    console.log("Fetching completed");
  }
};
console.log("Fetching Started");
fetchProduct(1);

// getProduct().then(product => {
//     console.log(product);
// });

console.log("Request ended");
