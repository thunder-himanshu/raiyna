// src/routes/v1/customer/customer.wishlist.routes.js
const router = require("express").Router();
const {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
} = require("../../../controllers/customer/customer.wishlist.controller");
const { verifyToken } = require("../../../middleware/auth.middleware");

// All wishlist routes require authentication
router.use(verifyToken);

router.get("/", getWishlist);
router.post("/:productId", addToWishlist);
router.delete("/:productId", removeFromWishlist);
router.delete("/", clearWishlist);

module.exports = router;
