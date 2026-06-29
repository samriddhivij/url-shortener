//"Middleware" in Express means a function that runs before your actual route logic, 
// and can either let the request continue or stop it

import rateLimit from "express-rate-limit";

// Applied to URL-creation endpoint to stop someone from spamming
// the API and flooding the database with junk short codes.
export const shortenLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minute window
  max: 20, // max 20 shorten-requests per IP per window
  standardHeaders: true, // returns RateLimit-* headers
  legacyHeaders: false,
  message: {
    error: "Too many URLs created from this IP, please try again later.",
  },
});

// A separate, more generous limiter for the redirect endpoint itself —
// real traffic to a popular link could legitimately be high, so this
// only protects against obvious abuse (bots hammering one link).
export const redirectLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute window
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, slow down." },
});
