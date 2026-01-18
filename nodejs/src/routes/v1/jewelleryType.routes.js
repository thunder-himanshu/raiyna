// src/routes/v1/jewelleryType.routes.js
const { Router } = require("express");
const router = Router();
const {
  createType,
  getAllTypes,
} = require("../../controllers/admin/jewelleryType.controller");
const { verifyToken, isBossOnly } = require("../../middleware/auth.middleware");

// Only Boss can create
router.post("/create", verifyToken, isBossOnly, createType);

// Anyone logged in can read (for dropdown)
router.get("/", verifyToken, getAllTypes);

module.exports = router;
