// src/scripts/insertJewelleryTypes.js
const mongoose = require("mongoose");
const JewelleryType = require("../models/JewelleryType.model");

const jewelleryTypes = [
  // ========== HER SUB-CATEGORIES (from categoryData.her) ==========
  { name: "Rings", description: "Silver rings for women" },
  { name: "Earrings", description: "Silver earrings for women" },
  { name: "Necklaces", description: "Silver necklaces for women" },
  { name: "Bracelets", description: "Silver bracelets for women" },
  { name: "Nosepins", description: "Silver nosepins for women" },
  { name: "Anklets", description: "Silver anklets for women" },

  // ========== HIM SUB-CATEGORIES (from categoryData.him) ==========
  { name: "Rings", description: "Silver rings for men" },
  { name: "Chains", description: "Silver chains for men" },
  { name: "Pendants", description: "Silver pendants for men" },
  { name: "Bracelets", description: "Silver bracelets for men" },

  // ========== KIDS SUB-CATEGORIES (from categoryData.kids) ==========
  { name: "Baby Bangles", description: "Silver bangles for babies" },
  { name: "Baby Rings", description: "Silver rings for babies" },
  { name: "Baby Pendants", description: "Silver pendants for babies" },

  // ========== OCCASION CATEGORIES (from occasionData) ==========
  { name: "Office Wear", description: "Jewellery suitable for office" },
  { name: "Daily Wear", description: "Everyday jewellery" },
  { name: "Party Wear", description: "Jewellery for parties and events" },
  { name: "Bridal Silver", description: "Bridal silver jewellery" },
  { name: "Festival Collection", description: "Festival special jewellery" },
  { name: "Corporate Gifts", description: "Corporate gifting options" },

  // ========== SPECIAL CATEGORIES (from specialData) ==========
  { name: "Indian God Idols", description: "Silver idols of Indian deities" },
  { name: "Zodiac Jewelry", description: "Zodiac sign based jewellery" },
  { name: "Sterling Silver Coins", description: "Silver coins and bars" },
  { name: "Couple Bands", description: "Matching bands for couples" },
  { name: "Personalized Engravings", description: "Custom engraved jewellery" },

  // ========== SEARCH SUGGESTION CATEGORIES ==========
  { name: "Silver Rings", description: "Silver rings collection" },
  { name: "Ganesha Idol", description: "Lord Ganesha silver idols" },
  { name: "Baby Bangles", description: "Silver bangles for babies" },
  { name: "Office Earrings", description: "Earrings suitable for office" },

  // ========== ADDITIONAL CATEGORIES ==========
  { name: "Products", description: "All products" },
  { name: "Collections", description: "Product collections" },
];

async function insertJewelleryTypes() {
  try {
    // Connect to MongoDB
    await mongoose.connect("mongodb://localhost:27017/ecommerce_db");
    console.log("Connected to MongoDB successfully");

    // Clear existing data (optional)
    await JewelleryType.deleteMany({});
    console.log("Cleared existing jewellery types");

    // Insert all jewellery types
    const userId = "691ed2654f4b415420ae8631"; // Replace with actual user ID

    const jewelleryTypesWithUser = jewelleryTypes.map((type) => ({
      ...type,
      createdBy: userId,
    }));

    const result = await JewelleryType.insertMany(jewelleryTypesWithUser);

    console.log(`Successfully inserted ${result.length} jewellery types:`);
    console.log("=".repeat(60));
  } catch (error) {
    console.error("Error inserting jewellery types:", error);
  } finally {
    // Close the connection
    await mongoose.connection.close();
    console.log("MongoDB connection closed");
  }
}

// Run the function
insertJewelleryTypes();
