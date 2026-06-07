import { prisma } from "@/lib/prisma";

const MAX_REQUESTS = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS ?? "100", 10);
const WINDOW_MS = parseInt(process.env.RATE_LIMIT_WINDOW_MS ?? "60000", 10);

export async function rateLimit(key: string): Promise<{ success: boolean; remaining: number }> {
  const windowStart = new Date(Date.now() - WINDOW_MS);

  await prisma.rateLimitLog.deleteMany({
    where: { createdAt: { lt: windowStart } },
  });

  const count = await prisma.rateLimitLog.count({
    where: {
      key,
      createdAt: { gte: windowStart },
    },
  });

  if (count >= MAX_REQUESTS) {
    return { success: false, remaining: 0 };
  }

  await prisma.rateLimitLog.create({ data: { key } });

  return { success: true, remaining: MAX_REQUESTS - count - 1 };
}

export async function checkRateLimit(identifier: string, action: string) {
  const key = `${identifier}:${action}`;
  const result = await rateLimit(key);
  if (!result.success) {
    throw new Error("Rate limit exceeded. Please try again later.");
  }
  return result;
}
