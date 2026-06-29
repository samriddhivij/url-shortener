import express from "express";
import geoip from "geoip-lite";
import { UAParser } from "ua-parser-js";
import Url from "../models/Url.js";
import Click from "../models/Click.js";
import redisClient from "../config/redis.js";
import { redirectLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

// Pulls the real client IP. Render/most hosts sit behind a proxy, so the
// actual visitor IP is in the x-forwarded-for header, not req.socket.
const getClientIp = (req) => {
  const forwarded = req.headers["x-forwarded-for"];
  return forwarded ? forwarded.split(",")[0].trim() : req.socket.remoteAddress;
};

// GET /:code  -> looks up the original URL and redirects
router.get("/:code", redirectLimiter, async (req, res) => {
  const { code } = req.params;

  try {
    // 1. CACHE FIRST — check Redis before touching MongoDB at all.
    //    This is the whole point of the caching layer: redirects are the
    //    most frequent operation in this app, so they should be the fastest.
    let originalUrl = await redisClient.get(code);
    let fromCache = true;

    if (!originalUrl) {
      // 2. CACHE MISS — fall back to MongoDB.
      fromCache = false;
      const urlDoc = await Url.findOne({ shortCode: code });

      if (!urlDoc) {
        return res.status(404).send("Short URL not found.");
      }

      originalUrl = urlDoc.originalUrl;

      // Populate the cache so the NEXT request for this code is fast.
      await redisClient.set(code, originalUrl, { EX: 60 * 60 * 24 });
    }

    // 3. LOG THE CLICK — fire-and-forget style (we don't await blocking
    //    the redirect on this) so analytics logging never slows down
    //    the actual user-facing redirect.
    logClick(req, code).catch((err) =>
      console.error("Click logging failed:", err.message)
    );

    return res.redirect(originalUrl);
  } catch (err) {
    console.error(err);
    return res.status(500).send("Something went wrong.");
  }
});

// Resolves visitor IP -> location, parses their device/browser from the
// User-Agent header, and stores a Click document + increments the counter.
async function logClick(req, code) {
  const ip = getClientIp(req);

  // geoip-lite is an OFFLINE lookup (bundled database, no network call),
  // which is why this can safely run on every single click without adding
  // latency or hitting any external API's rate limit.
  const geo = geoip.lookup(ip) || {};

  const parser = new UAParser(req.headers["user-agent"]);
  const ua = parser.getResult();

  await Click.create({
    shortCode: code,
    ip,
    country: geo.country || "Unknown",
    region: geo.region || "Unknown",
    city: geo.city || "Unknown",
    device: ua.device.type || "desktop",
    browser: ua.browser.name || "Unknown",
    os: ua.os.name || "Unknown",
  });

  // Denormalized counter on the Url document for instant dashboard reads
  // without re-aggregating the whole Click collection every page load.
  await Url.updateOne({ shortCode: code }, { $inc: { clickCount: 1 } });
}

export default router;
