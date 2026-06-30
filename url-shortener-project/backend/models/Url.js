import mongoose from "mongoose";
//this defines the schema/shape of the document in MongoDB's urls collection

const urlSchema = new mongoose.Schema(
  {
    // The original long URL the user wants to shorten
    originalUrl: {
      type: String,
      required: true,
    },
    // The generated short code, e.g. "aZ3kP9"
    shortCode: {
      type: String,
      required: true,
      unique: true,
      index: true, // indexed because we look this up on EVERY redirect
    },
    // Base64 data URL of the generated QR code image
    qrCode: {
      type: String,
    },
    // Total click counter (denormalized for fast dashboard reads,
    // instead of always running a COUNT aggregation over Click documents)
    clickCount: {
      type: Number,
      default: 0,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Url", urlSchema);
