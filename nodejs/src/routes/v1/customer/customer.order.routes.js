// src/routes/v1/customer/customer.order.routes.js
const router = require("express").Router();
const {
  createOrder,
  getOrders,
  getOrderById,
  verifyPayment,
} = require("../../../controllers/customer/customer.order.controller");
const { verifyToken } = require("../../../middleware/auth.middleware");

// All order routes require authentication
router.use(verifyToken);

router.post("/", createOrder);
router.get("/", getOrders);
router.get("/:id", getOrderById);
router.post("/:id/verify-payment", verifyPayment);

module.exports = router;
