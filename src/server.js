const app = require("./app");
const { connectDB } = require("./config/db");
const { connectRedis } = require("./config/redis");

const PORT = Number(process.env.PORT || 5001);

const startServer = async () => {
  try {
    await connectDB();

    connectRedis().catch((error) => {
      console.error("Redis connection failed:", error.message);
    });

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
