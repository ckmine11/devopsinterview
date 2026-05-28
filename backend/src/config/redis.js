const Redis = require("ioredis");

let redis;

const initRedis = () => {
  try {
    redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379", {
      maxRetriesPerRequest: 3,
      enableReadyCheck: false,
      lazyConnect: true,
    });
    redis.on("connect", () => console.log("[Redis] Connected"));
    redis.on("error", (err) => console.error("[Redis] Error:", err.message));
  } catch (err) {
    console.error("[Redis] Init error:", err.message);
  }
};

const getRedis = () => redis;

module.exports = { initRedis, getRedis };
