// src/controllers/customer/customer.wishlist.controller.js
const User = require("../../models/User.model");
const Jewellery = require("../../models/Jewellery.model");
const DailyRate = require("../../models/DailyRate.model");

// LIVE PRICE CALCULATION (Copied from jewellery.controller.js)
const calculatePrice = async (product) => {
  try {
    const todayRate = await DailyRate.findOne().sort({ date: -1 });
    
    if (!todayRate) {
      return {
        finalPrice: 0,
        mrp: 0,
        message: "Daily rate not updated yet",
        rateUsed: 0,
      };
    }

    const rates = todayRate.rates || {};

    const rateMap = new Map([
      ["24K", rates.gold_24k],
      ["22K", rates.gold_22k],
      ["18K", rates.gold_18k],
      ["925", rates.silver],
      ["SILVER", rates.silver],
      ["SILVER 925", rates.silver],
      ["925 SILVER", rates.silver],
      ["STERLING SILVER", rates.silver],
      ["PLATINUM", rates.platinum || 0],
      ["PLAT", rates.platinum || 0],
    ]);

    let ratePerGram = 0;
    const purityUpper = String(product.purity || "").toUpperCase();
    const materialUpper = String(product.material || "").toUpperCase();

    ratePerGram =
      rateMap.get(purityUpper) ||
      rateMap.get(materialUpper) ||
      rateMap.get(`${purityUpper} ${materialUpper}`) ||
      rateMap.get(`${materialUpper} ${purityUpper}`);

    if (!ratePerGram) {
      if (purityUpper === "925" || purityUpper.includes("925")) {
        ratePerGram = rates.silver;
      } else if (materialUpper.includes("SILVER")) {
        ratePerGram = rates.silver;
      } else if (purityUpper.includes("SILVER")) {
        ratePerGram = rates.silver;
      }
    }

    if (!ratePerGram) {
      if (materialUpper.includes("GOLD")) {
        ratePerGram = rates.gold_22k;
      } else if (materialUpper.includes("SILVER")) {
        ratePerGram = rates.silver;
      } else if (
        materialUpper.includes("PLATINUM") ||
        materialUpper.includes("PLAT")
      ) {
        ratePerGram = rates.platinum || 0;
      }
    }

    if (!ratePerGram || ratePerGram === 0) {
      return {
        finalPrice: 0,
        mrp: 0,
        message: "No rate found",
        rateUsed: 0,
      };
    }

    const basePrice = Math.round(product.weight * ratePerGram);
    const makingCharges = Math.round(
      (basePrice * (product.making_charges_percentage || 0)) / 100
    );
    const platingFees = product.plating_fees || 0;
    const additionalCharges = product.additional_charges || 0;

    const mrp = basePrice + makingCharges + platingFees + additionalCharges;

    const discountAmount = Math.round(
      (mrp * (product.discount_percentage || 0)) / 100
    );
    const priceAfterDiscount = mrp - discountAmount;

    const gstRate = product.gst_percentage || 0;
    const gstAmount = Math.round((priceAfterDiscount * gstRate) / 100);
    const finalPrice = priceAfterDiscount + gstAmount;

    return {
      basePrice,
      makingCharges,
      platingFees,
      additionalCharges,
      mrp,
      discountAmount,
      priceAfterDiscount,
      gstAmount,
      gstRate,
      finalPrice,
      rateUsed: ratePerGram,
      date: todayRate.date,
      message: `Live price calculated`,
    };
  } catch (error) {
    console.error("Price calculation failed:", error);
    return {
      finalPrice: 0,
      mrp: 0,
      message: "Price calculation error: " + error.message,
    };
  }
};

// ==================== GET WISHLIST ====================
const getWishlist = async (req, res) => {
  try {
    // Select jewellery_images instead of images, and all fields needed for price calc
    const user = await User.findById(req.user._id).populate({
      path: 'wishlist',
      select: 'name slug gender jewellery_images image_versions material purity weight category stock making_charges_percentage discount_percentage plating_fees additional_charges gst_percentage'
    });

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Process wishlist items to calculate price, map images, etc.
    const processedWishlist = await Promise.all(user.wishlist.map(async (item) => {
      // If item is null (product deleted), item will be null if populate failed? 
      // Mongoose populate usually returns null for missing refs if not configured otherwise.
      if (!item) return null; 
      
      const productObj = item.toObject();
      const priceData = await calculatePrice(productObj);
      
      const price = {
        basePrice: priceData.basePrice || 0,
        makingCharges: priceData.makingCharges || 0,
        platingFees: priceData.platingFees || 0,
        additionalCharges: priceData.additionalCharges || 0,
        mrp: priceData.mrp || 0,
        discount: priceData.discountAmount || 0,
        gst: priceData.gstAmount || 0,
        gstRate: priceData.gstRate || 3,
        final: priceData.finalPrice || 0,
        rateUsed: priceData.rateUsed || 0,
      };

      // Map images: Use jewellery_images as 'images' for frontend compatibility
      const images = productObj.jewellery_images || [];

      return {
        ...productObj,
        price,
        images, 
      };
    }));

    // Filter out nulls
    const validWishlist = processedWishlist.filter(item => item !== null);

    res.status(200).json({
      success: true,
      message: "Wishlist fetched successfully",
      wishlist: validWishlist,
      count: validWishlist.length
    });
  } catch (error) {
    console.error("Get Wishlist Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ==================== ADD TO WISHLIST ====================
const addToWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    // Verify product exists
    const product = await Jewellery.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const user = await User.findById(req.user._id);
    
    // Check if already in wishlist
    if (user.wishlist.includes(productId)) {
      return res.status(400).json({ 
        success: false, 
        message: "Product already in wishlist" 
      });
    }

    // Add to wishlist
    user.wishlist.push(productId);
    await user.save();

    res.status(200).json({
      success: true,
      message: "Added to wishlist",
      wishlist: user.wishlist
    });
  } catch (error) {
    console.error("Add to Wishlist Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ==================== REMOVE FROM WISHLIST ====================
const removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    const user = await User.findById(req.user._id);
    
    // Remove from wishlist
    user.wishlist = user.wishlist.filter(id => id.toString() !== productId);
    await user.save();

    res.status(200).json({
      success: true,
      message: "Removed from wishlist",
      wishlist: user.wishlist
    });
  } catch (error) {
    console.error("Remove from Wishlist Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ==================== CLEAR WISHLIST ====================
const clearWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.wishlist = [];
    await user.save();

    res.status(200).json({
      success: true,
      message: "Wishlist cleared"
    });
  } catch (error) {
    console.error("Clear Wishlist Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist
};
