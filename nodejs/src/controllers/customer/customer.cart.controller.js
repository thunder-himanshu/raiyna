// src/controllers/customer/customer.cart.controller.js
const Cart = require("../../models/Cart.model");
const Jewellery = require("../../models/Jewellery.model");
const DailyRate = require("../../models/DailyRate.model");
const User = require("../../models/User.model");

// Helper: Calculate current price (same logic as product controller)
const calculateCurrentPrice = async (product) => {
  try {
    const todayRate = await DailyRate.findOne().sort({ date: -1 });
    if (!todayRate) {
      return { final: 0, mrp: 0 };
    }

    const rateMap = new Map([
      ["24K", todayRate.rates.gold_24k],
      ["22K", todayRate.rates.gold_22k],
      ["18K", todayRate.rates.gold_18k],
      ["925", todayRate.rates.silver],
      ["SILVER", todayRate.rates.silver],
      ["PLATINUM", todayRate.rates.platinum || 0],
    ]);

    let rate = rateMap.get(product.purity?.toUpperCase?.()) || 0;

    if (!rate && product.purity?.toString().includes("925")) {
      rate = todayRate.rates.silver;
    }

    if (!rate) return { final: 0, mrp: 0 };

    const basePrice = Math.round(product.weight * rate);
    const making = Math.round(
      (basePrice * (product.making_charges_percentage || 12)) / 100
    );
    const plating = product.plating_fees || 0;
    const extra = product.additional_charges || 0;

    const mrp = basePrice + making + plating + extra;
    const discount = Math.round(
      (mrp * (product.discount_percentage || 0)) / 100
    );
    const afterDiscount = mrp - discount;
    const gst = Math.round((afterDiscount * 3) / 100);
    const final = afterDiscount + gst;

    return { mrp, final };
  } catch (error) {
    return { final: 0, mrp: 0 };
  }
};

// GET /api/v1/customer/cart
const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user.id }).populate({
      path: "items.product",
      select: "name slug jewellery_gender jewellery_images image_versions jewellery_type material purity weight status is_hosted",
      populate: { path: "jewellery_type", select: "name slug" },
    });

    if (!cart) {
      // Create empty cart if doesn't exist
      cart = await Cart.create({ user: req.user.id, items: [] });
    }

    res.json({
      success: true,
      data: {
        _id: cart._id,
        items: cart.items,
        summary: {
          subtotal: cart.subtotal,
          totalItems: cart.totalItems,
        },
        expires_at: cart.expires_at,
      },
    });
  } catch (error) {
    console.error("Get cart error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// POST /api/v1/customer/cart/items
const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    // Validation
    if (!productId) {
      return res
        .status(400)
        .json({ success: false, message: "Product ID is required" });
    }

    if (quantity < 1 || quantity > 10) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be between 1 and 10",
      });
    }

    // Verify product exists and is available
    const product = await Jewellery.findOne({
      _id: productId,
      status: "active",
      is_hosted: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or unavailable",
      });
    }

    // Calculate current price and lock it
    const price = await calculateCurrentPrice(product.toObject());

    if (price.final === 0) {
      return res.status(400).json({
        success: false,
        message: "Unable to calculate product price",
      });
    }

    // Find or create cart
    let cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      cart = new Cart({ user: req.user.id, items: [] });
    }

    // Check if product already in cart
    const existingItemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );

    if (existingItemIndex > -1) {
      // Update quantity
      const newQuantity = cart.items[existingItemIndex].quantity + quantity;

      if (newQuantity > 10) {
        return res.status(400).json({
          success: false,
          message: "Maximum quantity (10) exceeded for this product",
        });
      }

      cart.items[existingItemIndex].quantity = newQuantity;
    } else {
      // Add new item
      if (cart.items.length >= 20) {
        return res.status(400).json({
          success: false,
          message: "Cart is full (maximum 20 items)",
        });
      }

      cart.items.push({
        product: productId,
        quantity,
        price_at_add: {
          mrp: price.mrp,
          final: price.final,
        },
      });
    }

    await cart.save();

    // Populate and return
    cart = await Cart.findById(cart._id).populate({
      path: "items.product",
      select: "name slug jewellery_gender jewellery_images image_versions jewellery_type material purity weight",
      populate: { path: "jewellery_type", select: "name slug" },
    });

    res.json({
      success: true,
      message: "Item added to cart",
      data: {
        _id: cart._id,
        items: cart.items,
        summary: {
          subtotal: cart.subtotal,
          totalItems: cart.totalItems,
        },
      },
    });
  } catch (error) {
    console.error("Add to cart error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// PATCH /api/v1/customer/cart/items/:itemId
const updateCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 1 || quantity > 10) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be between 1 and 10",
      });
    }

    const cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      return res
        .status(404)
        .json({ success: false, message: "Cart not found" });
    }

    const item = cart.items.id(itemId);

    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Item not found in cart" });
    }

    item.quantity = quantity;
    await cart.save();

    // Populate and return
    const updatedCart = await Cart.findById(cart._id).populate({
      path: "items.product",
      select: "name slug jewellery_gender jewellery_images image_versions jewellery_type material purity weight",
      populate: { path: "jewellery_type", select: "name slug" },
    });

    res.json({
      success: true,
      message: "Cart item updated",
      data: {
        _id: updatedCart._id,
        items: updatedCart.items,
        summary: {
          subtotal: updatedCart.subtotal,
          totalItems: updatedCart.totalItems,
        },
      },
    });
  } catch (error) {
    console.error("Update cart item error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// DELETE /api/v1/customer/cart/items/:itemId
const removeCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;

    const cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      return res
        .status(404)
        .json({ success: false, message: "Cart not found" });
    }

    const item = cart.items.id(itemId);

    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Item not found in cart" });
    }

    // Remove using Mongoose subdocument pull (replaces deprecated remove())
    cart.items.pull(itemId);
    await cart.save();

    // Populate and return
    const updatedCart = await Cart.findById(cart._id).populate({
      path: "items.product",
      select: "name slug jewellery_gender jewellery_images image_versions jewellery_type material purity weight",
      populate: { path: "jewellery_type", select: "name slug" },
    });

    res.json({
      success: true,
      message: "Item removed from cart",
      data: {
        _id: updatedCart._id,
        items: updatedCart.items,
        summary: {
          subtotal: updatedCart.subtotal,
          totalItems: updatedCart.totalItems,
        },
      },
    });
  } catch (error) {
    console.error("Remove cart item error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// DELETE /api/v1/customer/cart (Clear entire cart)
const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      return res
        .status(404)
        .json({ success: false, message: "Cart not found" });
    }

    cart.items = [];
    await cart.save();

    res.json({
      success: true,
      message: "Cart cleared",
      data: {
        _id: cart._id,
        items: [],
        summary: {
          subtotal: 0,
          totalItems: 0,
        },
      },
    });
  } catch (error) {
    console.error("Clear cart error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// POST /api/v1/customer/cart/items/:itemId/move-to-wishlist
const moveToWishlist = async (req, res) => {
  try {
    const { itemId } = req.params;

    // Find the cart and the item
    const cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      return res
        .status(404)
        .json({ success: false, message: "Cart not found" });
    }

    const item = cart.items.id(itemId);

    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Item not found in cart" });
    }

    // Get the product ID before removing from cart
    const productId = item.product.toString();

    // Verify product exists
    const product = await Jewellery.findById(productId);
    if (!product) {
      return res.status(404).json({ 
        success: false, 
        message: "Product not found" 
      });
    }

    // Find the user
    const user = await User.findById(req.user.id);

    // Check if already in wishlist
    const alreadyInWishlist = user.wishlist.includes(productId);

    // Add to wishlist if not already there
    if (!alreadyInWishlist) {
      user.wishlist.push(productId);
      await user.save();
    }

    // Remove from cart using pull (replaces deprecated remove())
    cart.items.pull(itemId);
    await cart.save();

    // Populate and return updated cart
    const updatedCart = await Cart.findById(cart._id).populate({
      path: "items.product",
      select: "name slug jewellery_gender jewellery_images image_versions jewellery_type material purity weight",
      populate: { path: "jewellery_type", select: "name slug" },
    });

    res.json({
      success: true,
      message: alreadyInWishlist 
        ? "Item removed from cart (already in wishlist)" 
        : "Item moved to wishlist",
      data: {
        cart: {
          _id: updatedCart._id,
          items: updatedCart.items,
          summary: {
            subtotal: updatedCart.subtotal,
            totalItems: updatedCart.totalItems,
          },
        },
        addedToWishlist: !alreadyInWishlist,
      },
    });
  } catch (error) {
    console.error("Move to wishlist error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  moveToWishlist,
};
