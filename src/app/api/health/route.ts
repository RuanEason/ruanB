import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getRedisClient } from "@/lib/redis";

export async function GET() {
  const dbResult = await prisma.$queryRaw<Array<{ value: number }>>`SELECT 1 AS value`;
  const redis = await getRedisClient();
  const redisResult = await redis.ping();
  const mysqlValue = dbResult[0]?.value;

  return NextResponse.json({
    ok: true,
    mysql: mysqlValue !== undefined && Number(mysqlValue) === 1 ? "connected" : "unknown",
    redis: redisResult === "PONG" ? "connected" : redisResult,
    timestamp: new Date().toISOString(),
  });
}
