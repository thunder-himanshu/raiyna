// src/models/Cart.model.js
const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Jewellery",
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, "Quantity must be at least 1"],
    max: [10, "Quantity cannot exceed 10"],
    default: 1,
  },
  price_at_add: {
    mrp: {
      type: Number,
      required: true,
    },
    final: {
      type: Number,
      required: true,
    },
  },
  added_at: {
    type: Date,
    default: Date.now,
  },
});

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // One cart per user
      index: true,
    },
    items: {
      type: [cartItemSchema],
      validate: {
        validator: function (items) {
          return items.length <= 20; // Max 20 items in cart
        },
        message: "Cart cannot contain more than 20 items",
      },
      default: [],
    },
    expires_at: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// TTL Index: Auto-delete carts after expiration
cartSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });

// Compound index for item lookups
cartSchema.index({ user: 1, "items.product": 1 });

// Update expires_at on any cart modification
cartSchema.pre("save", function (next) {
  if (this.isModified("items")) {
    this.expires_at = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  }
  next();
});

// Virtual for total items count
cartSchema.virtual("totalItems").get(function () {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
});

// Virtual for subtotal
cartSchema.virtual("subtotal").get(function () {
  return this.items.reduce(
    (sum, item) => sum + item.price_at_add.final * item.quantity,
    0
  );
});

// Ensure virtuals are included in JSON
cartSchema.set("toJSON", { virtuals: true });
cartSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Cart", cartSchema);
