const mongoose = require("mongoose");

const materialSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    // We store purities as an array of objects
    // Each purity has a display name and a mapping to the daily rate key
    purities: [
      {
        name: { type: String, required: true, trim: true }, // Display: "22K", "925"
        rateKey: { type: String, trim: true }, // Mapping: "gold_22k", "silver"
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Material", materialSchema);
