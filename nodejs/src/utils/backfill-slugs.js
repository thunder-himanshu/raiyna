// Migration Script: Backfill Slugs for Existing Products
// Run with: node src/utils/backfill-slugs.js

require("dotenv").config();
const mongoose = require("mongoose");
const Jewellery = require("../models/Jewellery.model");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB");
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error);
    process.exit(1);
  }
};

const generateSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

const backfillSlugs = async () => {
  try {
    console.log("🔍 Finding products without slugs...");
    
    const productsWithoutSlugs = await Jewellery.find({
      $or: [{ slug: null }, { slug: { $exists: false } }]
    });
    
    console.log(`📊 Found ${productsWithoutSlugs.length} products without slugs`);
    
    if (productsWithoutSlugs.length === 0) {
      console.log("✅ All products already have slugs!");
      return;
    }
    
    let successCount = 0;
    let errorCount = 0;
    
    for (const product of productsWithoutSlugs) {
      try {
        let baseSlug = generateSlug(product.name);
        let slug = baseSlug;
        let counter = 1;
        
        // Check uniqueness
        while (await Jewellery.findOne({ slug, _id: { $ne: product._id } })) {
          slug = `${baseSlug}-${counter}`;
          counter++;
        }
        
        product.slug = slug;
        await product.save();
        
        console.log(`✅ Generated slug for "${product.name}": ${slug}`);
        successCount++;
      } catch (error) {
        console.error(`❌ Failed to generate slug for product ${product._id}:`, error.message);
        errorCount++;
      }
    }
    
    console.log("\n===== BACKFILL COMPLETE =====");
    console.log(`✅ Success: ${successCount} products`);
    console.log(`❌ Errors: ${errorCount} products`);
    console.log(`📊 Total: ${productsWithoutSlugs.length} products processed`);
    
  } catch (error) {
    console.error("❌ Backfill failed:", error);
  } finally {
    await mongoose.connection.close();
    console.log("🔌 Database connection closed");
  }
};

// Run the migration
(async () => {
  await connectDB();
  await backfillSlugs();
  process.exit(0);
})();
