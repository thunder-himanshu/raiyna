// src/models/Order.model.js
const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Jewellery",
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  price_at_order: {
    mrp: { type: Number, required: true },
    final: { type: Number, required: true },
  },
  // Product snapshot to preserve order details even if product is deleted
  product_snapshot: {
    name: { type: String, required: true },
    slug: String,
    material: String,
    purity: String,
    weight: Number,
    images: [String],
    sku: String,
  },
});

const shippingAddressSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  address: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  state: { type: String, required: true, trim: true },
  pincode: { type: String, required: true, trim: true },
  country: { type: String, default: "India", trim: true },
});

const orderSchema = new mongoose.Schema(
  {
    order_number: {
      type: String,
      unique: true,
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: function (items) {
          return items.length > 0;
        },
        message: "Order must contain at least one item",
      },
    },
    shipping_address: {
      type: shippingAddressSchema,
      required: true,
    },
    pricing: {
      subtotal: { type: Number, required: true, min: 0 },
      shipping: { type: Number, default: 0, min: 0 },
      tax: { type: Number, default: 0, min: 0 },
      discount: { type: Number, default: 0, min: 0 },
      total: { type: Number, required: true, min: 0 },
    },
    payment_method: {
      type: String,
      enum: ["razorpay", "stripe", "cod"],
      required: true,
      default: "razorpay",
    },
    payment_status: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded", "partially_refunded"],
      default: "pending",
      index: true,
    },
    order_status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
        "returned",
      ],
      default: "pending",
      index: true,
    },
    // Payment gateway IDs
    payment_id: String, // razorpay_payment_id or stripe_payment_intent_id
    razorpay_order_id: {
      type: String,
      index: true,
      sparse: true,
    },
    // Stock management
    stock_reserved: {
      type: Boolean,
      default: false,
    },
    stock_deducted: {
      type: Boolean,
      default: false,
    },
    // Tracking
    tracking: {
      confirmed_at: Date,
      shipped_at: Date,
      delivered_at: Date,
      cancelled_at: Date,
    },
    // Additional info
    notes: {
      type: String,
      maxlength: 500,
    },
    cancellation_reason: {
      type: String,
      maxlength: 500,
    },
    admin_notes: {
      type: String,
      maxlength: 1000,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
orderSchema.index({ user: 1, createdAt: -1 }); // User's orders sorted by date
orderSchema.index({ payment_status: 1, order_status: 1 }); // Admin filtering
orderSchema.index({ razorpay_order_id: 1 }, { sparse: true }); // Payment lookup
orderSchema.index({ createdAt: -1 }); // Recent orders

// Helper method: Generate unique order number
orderSchema.statics.generateOrderNumber = async function () {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const prefix = `ORD-${year}${month}`;

  // Get count of orders created today for sequence
  const startOfDay = new Date(date.setHours(0, 0, 0, 0));
  const endOfDay = new Date(date.setHours(23, 59, 59, 999));

  const count = await this.countDocuments({
    createdAt: { $gte: startOfDay, $lte: endOfDay },
  });

  // Retry logic for handling collisions
  let attempts = 0;
  const maxAttempts = 10;

  while (attempts < maxAttempts) {
    const sequence = String(count + attempts + 1).padStart(4, "0");
    const orderNumber = `${prefix}-${sequence}`;

    // Check if exists
    const exists = await this.findOne({ order_number: orderNumber });

    if (!exists) {
      return orderNumber;
    }

    attempts++;
  }

  // Fallback: use timestamp for absolute uniqueness
  const timestamp = Date.now().toString().slice(-6);
  return `${prefix}-${timestamp}`;
};

// Virtual: Total items
orderSchema.virtual("totalItems").get(function () {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
});

// Virtual: Can be cancelled
orderSchema.virtual("canBeCancelled").get(function () {
  return (
    this.order_status === "pending" ||
    this.order_status === "confirmed" ||
    (this.order_status === "processing" && this.payment_status !== "paid")
  );
});

// Pre-save: Update tracking timestamps
orderSchema.pre("save", function (next) {
  const now = new Date();

  if (this.isModified("order_status")) {
    if (this.order_status === "confirmed" && !this.tracking.confirmed_at) {
      this.tracking.confirmed_at = now;
    }
    if (this.order_status === "shipped" && !this.tracking.shipped_at) {
      this.tracking.shipped_at = now;
    }
    if (this.order_status === "delivered" && !this.tracking.delivered_at) {
      this.tracking.delivered_at = now;
    }
    if (this.order_status === "cancelled" && !this.tracking.cancelled_at) {
      this.tracking.cancelled_at = now;
    }
  }

  next();
});

// Ensure virtuals are included
orderSchema.set("toJSON", { virtuals: true });
orderSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Order", orderSchema);
