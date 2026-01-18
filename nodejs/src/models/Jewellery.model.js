// src/models/Jewellery.model.js - UPDATED WITH IMAGE_VERSIONS
const mongoose = require("mongoose");

const jewellerySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    jewellery_type: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JewelleryType",
      required: true,
    },
    jewellery_gender: {
      type: String,
      enum: ["men", "women", "unisex", "kids"],
      default: "unisex",
    },
    plating: {
      type: String,
      enum: ["none", "gold_plated", "rose_gold", "rhodium", "black_rhodium"],
      default: "none",
    },

    // SEPARATE DESCRIPTION SECTIONS
    shortDescription: {
      type: String,
      trim: true,
      maxlength: [200, "Short description cannot exceed 200 characters"],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [2000, "Description cannot exceed 2000 characters"],
    },

    features: [
      {
        type: String,
        trim: true,
      },
    ],

    specifications: {
      type: String,
      trim: true,
    },

    careWarranty: {
      type: String,
      trim: true,
    },

    // IMAGE FIELDS
    jewellery_images: [{ type: String }],

    image_versions: [
      {
        original: String,
        compressed: String,
        thumbnail: String,
        filename: String,
      },
    ],

    material: { type: String, required: true },
    purity: { type: String, required: true },
    weight: { type: Number, required: true },

    // ALL 100% DYNAMIC FROM FRONTEND!
    making_charges_percentage: { type: Number, default: 12 },
    discount_percentage: { type: Number, default: 0 },
    plating_fees: { type: Number, default: 0 },
    additional_charges: { type: Number, default: 0 },
    gst_percentage: { type: Number, default: 3 },
    jewellery_quantity: { type: Number, default: 1 },

    // NEW HOSTING FIELD - Always false by default
    is_hosted: { type: Boolean, default: false },

    sku: { type: String, unique: true, sparse: true },
    slug: { type: String, unique: true, sparse: true, index: true },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    occasion: {
      type: String,
      enum: [
        "Office Wear",
        "Daily Wear",
        "Party Wear",
        "Bridal Silver",
        "Festival Collection",
        "Corporate Gifts",
        "Casual",
        "Formal",
      ],
      trim: true,
      default: "Daily Wear",
      index: true,
    },

    special_collection: {
      type: String,
      enum: [
        "none",
        "Indian God Idols",
        "Zodiac Jewelry",
        "Sterling Silver Coins",
        "Couple Bands",
        "Personalized Engravings",
        "Custom Designs",
      ],
      trim: true,
      default: "none",
      index: true,
    },

    averageRating: { type: Number, default: 0 },
    ratingsCount: { type: Number, default: 0 },

    // SOFT DELETE FIELD
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// 1. Main Filter Index: Most common customer query
jewellerySchema.index({ status: 1, is_hosted: 1, jewellery_type: 1, createdAt: -1 });

// 2. Price Sort Proxy Index: Sort by weight instead of calculated price
jewellerySchema.index({ status: 1, is_hosted: 1, weight: 1 });

// 3. Slug Index: Ensure fast lookup by slug (unique is already handled in field definition but good to be explicit if needed, though field level is enough. We will add a compound one just in case we need to filter by status too for slug lookups)
jewellerySchema.index({ slug: 1, status: 1, is_hosted: 1 });

// Helper function to generate URL-safe slug
const generateSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special chars
    .replace(/[\s_]+/g, '-')   // Replace spaces/underscores with hyphens
    .replace(/^-+|-+$/g, '');   // Remove leading/trailing hyphens
};

// Auto SKU and Slug Generation
jewellerySchema.pre("save", async function (next) {
  try {
    // Generate SKU if missing
    if (!this.sku) {
      const random = Math.floor(1000 + Math.random() * 9000);
      this.sku = `${this.material[0].toUpperCase()}${this.purity}${random}`;
    }
    
    // Generate Slug if missing (for new products or backfill)
    if (!this.slug && this.name) {
      let baseSlug = generateSlug(this.name);
      let slug = baseSlug;
      let counter = 1;
      
      // Check for uniqueness and append counter if needed
      while (await mongoose.model('Jewellery').findOne({ slug, _id: { $ne: this._id } })) {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }
      
      this.slug = slug;
    }
    
    next();
  } catch (error) {
    next(error);
  }
});

module.exports = mongoose.model("Jewellery", jewellerySchema);
