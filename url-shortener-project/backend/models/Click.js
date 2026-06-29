import mongoose from "mongoose";

// Every time someone visits a short link, we store one Click document.
// Kept separate from the Url model because:
// 1. A URL can have thousands of clicks — embedding them in the Url
//    document would make it grow unbounded (bad for MongoDB performance).
// 2. We want to query/aggregate clicks independently (e.g. "clicks per day").
const clickSchema = new mongoose.Schema({
  shortCode: {
    type: String,
    required: true,
    index: true,
  },
  ip: {
    type: String,
  },
  country: {
    type: String,
    default: "Unknown",
  },
  city: {
    type: String,
    default: "Unknown",
  },
  region: {
    type: String,
    default: "Unknown",
  },
  // Parsed from the User-Agent header via ua-parser-js
  device: {
    type: String,
    default: "Unknown",
  },
  browser: {
    type: String,
    default: "Unknown",
  },
  os: {
    type: String,
    default: "Unknown",
  },
  clickedAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("Click", clickSchema);
