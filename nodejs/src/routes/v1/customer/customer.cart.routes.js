// src/routes/v1/customer/customer.cart.routes.js
const router = require("express").Router();
const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  moveToWishlist,
} = require("../../../controllers/customer/customer.cart.controller");
const { verifyToken } = require("../../../middleware/auth.middleware");

// All cart routes require authentication
router.use(verifyToken);

router.get("/", getCart);
router.post("/items", addToCart);
router.patch("/items/:itemId", updateCartItem);
router.post("/items/:itemId/move-to-wishlist", moveToWishlist);
router.delete("/items/:itemId", removeCartItem);
router.delete("/", clearCart);

module.exports = router;
