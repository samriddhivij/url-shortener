import express from "express";
import QRCode from "qrcode";
import Url from "../models/Url.js";
import redisClient from "../config/redis.js";
import { generateShortCode, isValidUrl } from "../utils/shortCode.js";
import { shortenLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();
const BASE_URL = process.env.BASE_URL || "http://localhost:5000";

// POST /api/shorten
// Body: { originalUrl: "https://example.com/some/very/long/path" }
router.post("/shorten", shortenLimiter, async (req, res) => {
  try {
    const { originalUrl } = req.body;

    if (!originalUrl || !isValidUrl(originalUrl)) {
      return res.status(400).json({ error: "Please provide a valid URL." });
    }

    // If this exact URL was already shortened before, reuse the existing
    // code instead of creating a duplicate entry.
    const existing = await Url.findOne({ originalUrl });
    if (existing) {
      return res.json({
        shortUrl: `${BASE_URL}/${existing.shortCode}`,
        qrCode: existing.qrCode,
      });
    }

    // Keep generating a code until we get one that isn't already taken.
    // Collision odds are extremely low with nanoid(7), so this loop will
    // almost always succeed on the first try.
    let shortCode;
    let isUnique = false;
    while (!isUnique) {
      shortCode = generateShortCode();
      const codeExists = await Url.findOne({ shortCode });
      if (!codeExists) isUnique = true;
    }

    const shortUrl = `${BASE_URL}/${shortCode}`;

    // Generate a QR code image (as a base64 data URL) that encodes the
    // short URL — scanning it just opens the short link in a phone browser.
    const qrCode = await QRCode.toDataURL(shortUrl);

    const newUrl = await Url.create({
      originalUrl,
      shortCode,
      qrCode,
    });

    // Pre-warm the Redis cache so the very first redirect hit is also fast,
    // instead of waiting for a cache miss to populate it.
    await redisClient.set(shortCode, originalUrl, { EX: 60 * 60 * 24 }); // 24h TTL

    res.status(201).json({
      shortUrl,
      qrCode: newUrl.qrCode,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while shortening URL." });
  }
});

export default router;
