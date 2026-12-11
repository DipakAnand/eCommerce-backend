const { redisClient } = require("../config/redis");

const CACHE_TTL = Number(process.env.CACHE_TTL || 60);

const getCache = async (key) => {
  if (!redisClient.isReady) return null;

  try {
    const data = await redisClient.get(key);

    return data === null ? null : JSON.parse(data);
  } catch (error) {
    console.error("Cache read error:", error.message);
    return null;
  }
};

const setCache = async (key, data, ttl = CACHE_TTL) => {
  if (!redisClient.isReady) return;

  try {
    await redisClient.set(key, JSON.stringify(data), { EX: ttl });
  } catch (error) {
    console.error("Cache write error:", error.message);
  }
};

const deleteCache = async (key) => {
  if (!redisClient.isReady) return;

  try {
    await redisClient.del(key);
  } catch (error) {
    console.error("Cache delete error:", error.message);
  }
};

module.exports = {
  getCache,
  setCache,
  deleteCache,
};
