// src/routes/v1/index.js
const { Router } = require("express");
const authRoutes = require("./auth.routes");
const adminRoutes = require("./admin.routes");
const jewelleryTypeRoutes = require("./jewelleryType.routes");
const jewelleryRoutes = require("./jewellery.routes");
const dailyRateRoutes = require("./dailyRate.routes");
const customerProductRoutes = require("./customer/customer.product.routes");
const searchRoutes = require("./search.routes");
// Only import what actually exists right now
// We'll add others later one by one
const router = Router();

router.use("/auth", authRoutes);
router.use("/admin", adminRoutes);
router.use("/jewellery-types", jewelleryTypeRoutes);
router.use("/jewellery", jewelleryRoutes);
router.use("/daily-rates", dailyRateRoutes);
router.use("/materials", require("./material.routes"));
router.use("/search", searchRoutes);

const customerCartRoutes = require("./customer/customer.cart.routes");
const customerOrderRoutes = require("./customer/customer.order.routes");
const customerWishlistRoutes = require("./customer/customer.wishlist.routes");
const customerAddressRoutes = require("./customer/customer.address.routes");
const webhookRoutes = require("./webhook.routes");

//customer routes

router.use("/customer/products", customerProductRoutes);
router.use("/customer/cart", customerCartRoutes);
router.use("/customer/orders", customerOrderRoutes);
router.use("/customer/wishlist", customerWishlistRoutes);
router.use("/customer/addresses", customerAddressRoutes);

// Customer Profile
const customerProfileRoutes = require("./customer/customer.profile.routes");
router.use("/customer/profile", customerProfileRoutes);

// Webhook routes (public - no auth required)
router.use("/webhooks", webhookRoutes);

// Temporary health route so you know it's working
router.get("/test", (req, res) => {
  res.json({ message: "API v1 is working perfectly! 🚀" });
});

module.exports = router;
