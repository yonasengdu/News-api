import { Request, Response, NextFunction } from "express";
import redis from "../../infrastructure/redis";

const MAX_READS_PER_WINDOW = 5;
const WINDOW_SECONDS = 60;

export async function readRateLimiter(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  try {
    const articleId = req.params.id;
    const identifier = req.user?.id || req.ip;
    const key = `readlog:${articleId}:${identifier}`;

    const current = await redis.incr(key);
    if (current === 1) {
      await redis.expire(key, WINDOW_SECONDS);
    }

    // Attach flag so the feed controller knows whether to skip logging
    (req as any).skipReadLog = current > MAX_READS_PER_WINDOW;
  } catch {
    // If Redis is down, don't block the request — just skip rate limiting
  }
  next();
}
