const express = require("express");
const router = express.Router();
const materialController = require("../../controllers/material.controller");

// Only admins should access these (middleware can be added later if needed)
router.post("/create", materialController.createMaterial);
router.get("/", materialController.getAllMaterials);
router.put("/:id", materialController.updateMaterial);
router.delete("/:id", materialController.deleteMaterial);

module.exports = router;
