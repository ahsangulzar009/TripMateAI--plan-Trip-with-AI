import { env } from "@/config/env.js";
import { rateLimit } from "express-rate-limit";

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 2000,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    code: "rate_limited",
    message: "Too many requests from this address. Wait a few minutes and try again."
  },
  skip: (req) => {
    const ip = req.ip || req.socket.remoteAddress || ""
    return (
      ip === "127.0.0.1" ||
      ip === "::1" ||
      ip === "::ffff:127.0.0.1" ||
      env.nodeEnv === "development"
    )
  }
})