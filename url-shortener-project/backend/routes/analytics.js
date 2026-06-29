import express from "express";
import Url from "../models/Url.js";
import Click from "../models/Click.js";

const router = express.Router();

// GET /api/analytics/:code
// Returns everything the dashboard needs in one call: totals, a
// clicks-per-day series for the line chart, and breakdowns for the
// pie/bar charts (country, device, browser).
router.get("/analytics/:code", async (req, res) => {
  try {
    const { code } = req.params;

    const urlDoc = await Url.findOne({ shortCode: code });
    if (!urlDoc) {
      return res.status(404).json({ error: "Short URL not found." });
    }

    const clicks = await Click.find({ shortCode: code }).sort({
      clickedAt: 1,
    });

    // --- Clicks per day (for a line/area chart) ---
    const clicksByDay = {};
    clicks.forEach((click) => {
      const day = click.clickedAt.toISOString().split("T")[0]; // YYYY-MM-DD
      clicksByDay[day] = (clicksByDay[day] || 0) + 1;
    });
    const timeline = Object.entries(clicksByDay).map(([date, count]) => ({
      date,
      count,
    }));

    // --- Breakdown helper (used for country, device, browser) ---
    const breakdown = (field) => {
      const counts = {};
      clicks.forEach((click) => {
        const key = click[field] || "Unknown";
        counts[key] = (counts[key] || 0) + 1;
      });
      return Object.entries(counts).map(([name, value]) => ({ name, value }));
    };

    res.json({
      shortCode: code,
      originalUrl: urlDoc.originalUrl,
      totalClicks: urlDoc.clickCount,
      timeline,
      countryBreakdown: breakdown("country"),
      deviceBreakdown: breakdown("device"),
      browserBreakdown: breakdown("browser"),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch analytics." });
  }
});

export default router;
