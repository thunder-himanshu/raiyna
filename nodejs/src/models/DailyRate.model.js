// src/models/DailyRate.model.js - FINAL CORRECT VERSION
const mongoose = require("mongoose");
const dailyRateSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true, default: Date.now, unique: true },

    // WRAP ALL RATES IN ONE OBJECT — THIS IS STANDARD!
    rates: {
      gold_24k: { type: Number, required: true },
      gold_22k: { type: Number, required: true },
      gold_18k: { type: Number, required: true },
      silver: { type: Number, required: true },
      platinum: { type: Number },
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("DailyRate", dailyRateSchema);
