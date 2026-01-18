const { Router } = require("express");
const router = Router();

const bossAuth = require("../../controllers/auth/boss.auth.controller");
const employeeAuth = require("../../controllers/auth/employee.auth.controller");

const { verifyToken, isBossOnly, isCustomerOnly } = require("../../middleware/auth.middleware");

// Public Routes
router.post("/boss/login", bossAuth.login);
router.post("/employee/login", employeeAuth.login);

// Customer Routes
const customerAuth = require("../../controllers/auth/customer.auth.controller");
router.post("/customer/register", customerAuth.register);
router.post("/customer/login", customerAuth.login);

// Customer Wishlist Routes (Protected)
const wishlistController = require("../../controllers/customer/customer.wishlist.controller");
router.get("/customer/wishlist", verifyToken, isCustomerOnly, wishlistController.getWishlist);
router.post("/customer/wishlist/:productId", verifyToken, isCustomerOnly, wishlistController.addToWishlist);
router.delete("/customer/wishlist/:productId", verifyToken, isCustomerOnly, wishlistController.removeFromWishlist);
router.delete("/customer/wishlist", verifyToken, isCustomerOnly, wishlistController.clearWishlist);

// CRITICAL: Protected Admin-Only Route
router.post("/boss/create-employee", verifyToken, isBossOnly, employeeAuth.createEmployee);

module.exports = router;
