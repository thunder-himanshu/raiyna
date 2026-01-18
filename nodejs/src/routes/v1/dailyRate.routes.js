// src/routes/v1/dailyRate.routes.js
const { Router } = require("express");
const router = Router();

const {
  updateDailyRate,
  getTodayRate,
} = require("../../controllers/dailyRate.controller");
const { verifyToken, isBossOnly } = require("../../middleware/auth.middleware");

// ONLY BOSS CAN UPDATE
router.post("/update", verifyToken, isBossOnly, updateDailyRate);

// Anyone logged in can view today's rate
router.get("/today", verifyToken, getTodayRate);

module.exports = router;
