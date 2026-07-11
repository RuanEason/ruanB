import { createClient } from "redis";

const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
  throw new Error("REDIS_URL is not set.");
}

const globalForRedis = globalThis as typeof globalThis & {
  redis?: ReturnType<typeof createClient>;
};

const redis =
  globalForRedis.redis ??
  createClient({
    url: redisUrl,
    pingInterval: 10_000,
  });

redis.on("error", (error) => {
  console.error("Redis Client Error", error);
});

if (process.env.NODE_ENV !== "production") {
  globalForRedis.redis = redis;
}

export async function getRedisClient() {
  if (!redis.isOpen) {
    await redis.connect();
  }

  return redis;
}
