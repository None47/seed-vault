import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const redis =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN
      })
    : null;

function createLimiter(limit: number, window: `${number} s` | `${number} m` | `${number} h`) {
  if (!redis) return null;
  return new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(limit, window),
    analytics: true
  });
}

export const rateLimits = {
  register: createLimiter(5, "1 h"),
  auth: createLimiter(10, "15 m"),
  createOrderPayment: createLimiter(20, "1 h"),
  products: createLimiter(100, "1 m"),
  kycUpload: createLimiter(10, "1 h"),
  contact: createLimiter(10, "1 h"),
  setup: createLimiter(5, "1 h")
};

export async function enforceRateLimit(
  limiter: Ratelimit | null,
  identifier: string
): Promise<{ success: true } | { success: false; error: string }> {
  if (!limiter) return { success: true };
  const { success } = await limiter.limit(identifier);
  if (!success) {
    return { success: false, error: "Too many requests. Try again later." };
  }
  return { success: true };
}
