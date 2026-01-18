// src/models/PaymentTransaction.model.js
const mongoose = require("mongoose");

const paymentTransactionSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    gateway: {
      type: String,
      enum: ["razorpay", "stripe", "cod"],
      required: true,
    },
    amount: {
      type: Number, // Amount in smallest currency unit (paise for INR)
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: "INR",
      uppercase: true,
    },
    // Razorpay specific fields
    razorpay_order_id: {
      type: String,
      index: true,
      sparse: true,
    },
    razorpay_payment_id: {
      type: String,
      unique: true, // Prevents duplicate payment processing (idempotency)
      sparse: true,
      index: true,
    },
    razorpay_signature: String,
    
    // Stripe specific fields (for future)
    stripe_payment_intent_id: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    stripe_charge_id: String,
    
    status: {
      type: String,
      enum: [
        "created", // Payment initiated
        "pending", // Awaiting confirmation
        "authorized", // Payment authorized
        "captured", // Payment captured
        "success", // Payment successful
        "failed", // Payment failed
        "refunded", // Full refund
        "partially_refunded", // Partial refund
      ],
      default: "created",
      required: true,
      index: true,
    },
    
    // Full gateway response for debugging
    gateway_response: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    
    // Webhook verification
    webhook_verified: {
      type: Boolean,
      default: false,
    },
    webhook_signature: String,
    webhook_event: String, // e.g., "payment.captured"
    webhook_received_at: Date,
    
    // Client metadata
    ip_address: String,
    user_agent: String,
    
    // Failure tracking
    failure_reason: String,
    failure_code: String,
    
    // Refund tracking
    refund_amount: {
      type: Number,
      default: 0,
      min: 0,
    },
    refund_reason: String,
    refunded_at: Date,
    
    // Idempotency
    idempotency_key: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for efficient queries
paymentTransactionSchema.index({ order: 1, status: 1 });
paymentTransactionSchema.index({ gateway: 1, status: 1 });
paymentTransactionSchema.index({ createdAt: -1 });

// Ensure at least one payment ID exists for non-COD
paymentTransactionSchema.pre("save", function (next) {
  if (this.gateway !== "cod" && this.status !== "created") {
    if (!this.razorpay_payment_id && !this.stripe_payment_intent_id) {
      return next(
        new Error("Payment ID is required for non-COD transactions")
      );
    }
  }
  next();
});

// Method: Mark payment as successful
paymentTransactionSchema.methods.markSuccess = function () {
  this.status = "success";
  return this.save();
};

// Method: Mark payment as failed
paymentTransactionSchema.methods.markFailed = function (reason, code) {
  this.status = "failed";
  this.failure_reason = reason;
  this.failure_code = code;
  return this.save();
};

// Method: Process refund
paymentTransactionSchema.methods.processRefund = function (amount, reason) {
  this.refund_amount += amount;
  this.refund_reason = reason;
  this.refunded_at = new Date();

  if (this.refund_amount >= this.amount) {
    this.status = "refunded";
  } else {
    this.status = "partially_refunded";
  }

  return this.save();
};

// Static: Find by payment ID (handles both Razorpay and Stripe)
paymentTransactionSchema.statics.findByPaymentId = function (paymentId) {
  return this.findOne({
    $or: [
      { razorpay_payment_id: paymentId },
      { stripe_payment_intent_id: paymentId },
    ],
  });
};

// Static: Find pending transactions older than X minutes (for cleanup)
paymentTransactionSchema.statics.findStale = function (minutes = 30) {
  const cutoff = new Date(Date.now() - minutes * 60 * 1000);
  return this.find({
    status: { $in: ["created", "pending"] },
    createdAt: { $lt: cutoff },
  });
};

module.exports = mongoose.model("PaymentTransaction", paymentTransactionSchema);
