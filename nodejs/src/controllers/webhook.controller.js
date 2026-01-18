// src/controllers/webhook.controller.js
const Order = require("../models/Order.model");
const PaymentTransaction = require("../models/PaymentTransaction.model");
const Jewellery = require("../models/Jewellery.model");
const { verifyWebhookSignature } = require("../utils/razorpay.utils");

/**
 * POST /api/v1/webhooks/razorpay
 * Handle Razorpay webhook events
 */
const handleRazorpayWebhook = async (req, res) => {
  try {
    const signature = req.headers["x-razorpay-signature"];
    const body = req.body;

    // 1. Verify webhook signature
    if (!signature) {
      console.error("Webhook signature missing");
      return res.status(400).json({ error: "Signature missing" });
    }

    const isValid = verifyWebhookSignature(body, signature);

    if (!isValid) {
      console.error("Invalid webhook signature");
      return res.status(400).json({ error: "Invalid signature" });
    }

    // 2. Extract event details
    const event = body.event;
    const payload = body.payload;

    console.log(`Webhook received: ${event}`);

    // 3. Handle different events
    switch (event) {
      case "payment.captured":
        await handlePaymentCaptured(payload);
        break;

      case "payment.failed":
        await handlePaymentFailed(payload);
        break;

      case "order.paid":
        await handleOrderPaid(payload);
        break;

      default:
        console.log(`Unhandled webhook event: ${event}`);
    }

    // 4. Acknowledge webhook
    res.status(200).json({ status: "ok" });
  } catch (error) {
    console.error("Webhook processing error:", error);
    // Still return 200 to prevent Razorpay retries for server errors
    res.status(200).json({ status: "error", message: error.message });
  }
};

/**
 * Handle payment.captured event
 */
const handlePaymentCaptured = async (payload) => {
  try {
    const payment = payload.payment.entity;
    const razorpayPaymentId = payment.id;
    const razorpayOrderId = payment.order_id;
    const amount = payment.amount;

    console.log(`Processing payment.captured: ${razorpayPaymentId}`);

    // Find transaction by payment ID (idempotency check)
    let transaction = await PaymentTransaction.findOne({
      razorpay_payment_id: razorpayPaymentId,
    });

    if (transaction) {
      // Already processed
      if (transaction.webhook_verified) {
        console.log(`Webhook already processed for payment: ${razorpayPaymentId}`);
        return;
      }
    } else {
      // Find by order ID
      transaction = await PaymentTransaction.findOne({
        razorpay_order_id: razorpayOrderId,
      });

      if (!transaction) {
        console.error(`Transaction not found for order: ${razorpayOrderId}`);
        return;
      }
    }

    // Update transaction
    transaction.razorpay_payment_id = razorpayPaymentId;
    transaction.status = "captured";
    transaction.webhook_verified = true;
    transaction.webhook_event = "payment.captured";
    transaction.webhook_received_at = new Date();
    transaction.gateway_response = payment;
    await transaction.save();

    // Update order
    const order = await Order.findById(transaction.order);

    if (!order) {
      console.error(`Order not found: ${transaction.order}`);
      return;
    }

    // Only update if not already paid (idempotency)
    if (order.payment_status !== "paid") {
      order.payment_status = "paid";
      order.order_status = "confirmed";
      order.payment_id = razorpayPaymentId;
      order.stock_deducted = true;
      await order.save();

      console.log(`Order ${order.order_number} marked as paid via webhook`);
    }
  } catch (error) {
    console.error("handlePaymentCaptured error:", error);
    throw error;
  }
};

/**
 * Handle payment.failed event
 */
const handlePaymentFailed = async (payload) => {
  try {
    const payment = payload.payment.entity;
    const razorpayOrderId = payment.order_id;
    const failureReason = payment.error_description || "Payment failed";
    const failureCode = payment.error_code || "UNKNOWN";

    console.log(`Processing payment.failed: ${razorpayOrderId}`);

    // Find transaction
    const transaction = await PaymentTransaction.findOne({
      razorpay_order_id: razorpayOrderId,
    });

    if (!transaction) {
      console.error(`Transaction not found for order: ${razorpayOrderId}`);
      return;
    }

    //Update transaction
    transaction.status = "failed";
    transaction.failure_reason = failureReason;
    transaction.failure_code = failureCode;
    transaction.webhook_verified = true;
    transaction.webhook_event = "payment.failed";
    transaction.webhook_received_at = new Date();
    transaction.gateway_response = payment;
    await transaction.save();

    // Update order and restore stock
    const order = await Order.findById(transaction.order);

    if (!order) {
      console.error(`Order not found: ${transaction.order}`);
      return;
    }

    if (order.payment_status !== "failed") {
      order.payment_status = "failed";
      order.order_status = "cancelled";
      await order.save();

      // Restore stock if it was reserved
      if (order.stock_reserved && !order.stock_deducted) {
        for (const item of order.items) {
          await Jewellery.findByIdAndUpdate(item.product, {
            $inc: { jewellery_quantity: item.quantity },
          });
        }
        console.log(`Stock restored for order ${order.order_number}`);
      }
    }
  } catch (error) {
    console.error("handlePaymentFailed error:", error);
    throw error;
  }
};

/**
 * Handle order.paid event (backup for payment.captured)
 */
const handleOrderPaid = async (payload) => {
  try {
    const order = payload.order.entity;
    const razorpayOrderId = order.id;

    console.log(`Processing order.paid: ${razorpayOrderId}`);

    // Find transaction
    const transaction = await PaymentTransaction.findOne({
      razorpay_order_id: razorpayOrderId,
    });

    if (!transaction) {
      console.error(`Transaction not found for order: ${razorpayOrderId}`);
      return;
    }

    // If already processed, skip
    if (transaction.status === "captured" || transaction.status === "success") {
      console.log(`Order already marked as paid: ${razorpayOrderId}`);
      return;
    }

    // Mark as success
    transaction.status = "success";
    transaction.webhook_verified = true;
    transaction.webhook_event = "order.paid";
    transaction.webhook_received_at = new Date();
    await transaction.save();

    // Update order
    const dbOrder = await Order.findById(transaction.order);

    if (dbOrder && dbOrder.payment_status !== "paid") {
      dbOrder.payment_status = "paid";
      dbOrder.order_status = "confirmed";
      dbOrder.stock_deducted = true;
      await dbOrder.save();

      console.log(`Order ${dbOrder.order_number} marked as paid via order.paid webhook`);
    }
  } catch (error) {
    console.error("handleOrderPaid error:", error);
    throw error;
  }
};

module.exports = {
  handleRazorpayWebhook,
};
