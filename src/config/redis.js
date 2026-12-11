const { createClient } = require("redis");

const redisClient = createClient({
  url: process.env.REDIS_URL,
  disableOfflineQueue: true,
  socket: {
    connectTimeout: 3000,
    reconnectStrategy: (retries) => {
      return Math.min(retries * 200, 3000);
    },
  },
});

redisClient.on("error", (error) => {
  console.error("Redis error:", error.message);
});

redisClient.on("ready", () => {
  console.log("Redis connected successfully");
});

const connectRedis = async () => {
  if (!redisClient.isOpen) {
    await redisClient.connect();
  }
};

module.exports = {
  redisClient,
  connectRedis,
};
