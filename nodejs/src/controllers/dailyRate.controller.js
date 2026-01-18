// src/controllers/dailyRate.controller.js
const DailyRate = require("../models/DailyRate.model");

// UPDATE TODAY'S RATES (Boss Only)
const updateDailyRate = async (req, res) => {
  try {
    let rates = req.body.rates || req.body; // Accept both formats!

    const payload = {
      rates: {
        gold_24k: rates.gold_24k,
        gold_22k: rates.gold_22k,
        gold_18k: rates.gold_18k,
        silver: rates.silver,
        platinum: rates.platinum || 0,
      },
      updatedBy: req.user.id,
    };

    // Delete old & create new
    await DailyRate.deleteMany({
      date: { $gte: new Date().setHours(0, 0, 0, 0) },
    });

    const newRate = await DailyRate.create(payload);
    await newRate.populate("updatedBy", "name");

    res.json({
      success: true,
      message: "Rates updated & all prices recalculated!",
      rate: newRate,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET TODAY'S RATE
const getTodayRate = async (req, res) => {
  try {
    const rate = await DailyRate.findOne({
      date: {
        $gte: new Date().setHours(0, 0, 0, 0),
        $lt: new Date().setHours(23, 59, 59, 999),
      },
    }).populate("updatedBy", "name email");

    if (!rate) {
      return res
        .status(404)
        .json({ success: false, message: "No rate set for today" });
    }

    res.json({ success: true, rate });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  updateDailyRate,
  getTodayRate,
};
