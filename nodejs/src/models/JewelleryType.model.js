// src/models/JewelleryType.model.js
const mongoose = require("mongoose");

const jewelleryTypeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    slug: {
      type: String,
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Auto generate slug (with plural form for consistency)
jewelleryTypeSchema.pre("save", function (next) {
  if (this.isModified("name")) {
    let slug = this.name
      .toLowerCase()
      .replace(/ & /g, "-")
      .replace(/[^a-z0-9]/g, "-");
    
    // Ensure plural form for common jewellery types (unless already plural)
    if (!slug.endsWith('s')) {
      slug = slug + 's';
    }
    
    this.slug = slug;
  }
  next();
});

module.exports = mongoose.model("JewelleryType", jewelleryTypeSchema);
