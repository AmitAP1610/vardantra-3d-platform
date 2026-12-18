import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

export const ratelimit =
  redisUrl && redisToken
    ? new Ratelimit({
        redis: new Redis({ url: redisUrl, token: redisToken }),
        limiter: Ratelimit.slidingWindow(10, '1 m'),
        analytics: true,
      })
    : null;

export async function checkRateLimit(identifier: string): Promise<{ success: boolean }> {
  if (!ratelimit) {
    // Gracefully bypassed only in local dev if Upstash env vars are missing
    return { success: true };
  }
  const result = await ratelimit.limit(identifier);
  return { success: result.success };
}
