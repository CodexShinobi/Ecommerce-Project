import { rateLimit } from "express-rate-limit";

const limiter = (limit) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many attempts. Please wait a few minutes and try again.",
    },
  });

export const authLimiter = limiter(20);
export const formLimiter = limiter(10);
