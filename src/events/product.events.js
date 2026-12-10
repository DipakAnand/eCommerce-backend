const eventBus = require("./eventBus");

console.log("Product event listener registered");

eventBus.on("products:exported", (data) => {
  console.log("Product export generated:", data);
});
