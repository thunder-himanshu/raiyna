// src/routes/v1/customer/customer.product.routes.js
const router = require("express").Router();
const {
  getAllProducts,
  getProductById,
  getProductBySlug,
  getFilterOptions,
  getRelatedProducts,
  getNavigation,
} = require("../../../controllers/customer/customer.product.controller");

router.get("/", getAllProducts);
router.get("/navigation", getNavigation);
router.get("/filters/options", getFilterOptions);
router.get("/related/:id", getRelatedProducts);
router.get("/slug/:slug", getProductBySlug);
router.get("/:id", getProductById);

module.exports = router;
