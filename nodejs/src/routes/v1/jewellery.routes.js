// src/routes/jewellery.routes.js - UPDATED
const express = require("express");
const router = express.Router();
const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  updateHostingStatus,
  deleteProductImage,
  getFilterOptions, // Add new import
} = require("../../controllers/jewellery.controller");
const {
  uploadProductImages,
  processProductImages,
} = require("../../middleware/upload.middleware");
const { verifyToken } = require("../../middleware/auth.middleware");

// Apply authentication to all routes
router.use(verifyToken);

// CREATE PRODUCT - with image upload
router.post(
  "/create",
  uploadProductImages,
  processProductImages,
  createProduct
);

// UPDATE PRODUCT - with image upload
router.patch("/:id", uploadProductImages, processProductImages, updateProduct);

// UPDATE HOSTING STATUS
router.patch("/:id/hosting", updateHostingStatus);

// DELETE PRODUCT IMAGE
router.delete("/:id/images/:imageId", deleteProductImage);

// GET FILTER OPTIONS - NEW ENDPOINT
router.get("/filters/options", getFilterOptions);

// Other routes (no image processing needed)
router.get("/", getAllProducts);
router.get("/:id", getProductById);

module.exports = router;
