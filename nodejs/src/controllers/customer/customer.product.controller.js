// src/controllers/customer/customer.product.controller.js - HARDENED 2025
const Jewellery = require("../../models/Jewellery.model");
const JewelleryType = require("../../models/JewelleryType.model");
const DailyRate = require("../../models/DailyRate.model");
const Material = require("../../models/Material.model");
const { mapProductToDTO } = require("../../utils/dto.utils");

// CACHING: Store daily rate in memory for 1 hour to prevent DB spam
let cachedRate = null;
let lastRateFetch = 0;
const RATE_CACHE_TTL = 60 * 60 * 1000; // 1 hour

const getCachedRate = async () => {
  const now = Date.now();
  if (cachedRate && now - lastRateFetch < RATE_CACHE_TTL) {
    return cachedRate;
  }
  const rate = await DailyRate.findOne().sort({ date: -1 });
  if (rate) {
    cachedRate = rate;
    lastRateFetch = now;
  }
  return cachedRate;
};

// CACHING: Store materials in memory
let cachedMaterials = null;
let lastMaterialsFetch = 0;
const MATERIALS_CACHE_TTL = 60 * 60 * 1000; // 1 hour

const getCachedMaterials = async () => {
  const now = Date.now();
  if (cachedMaterials && now - lastMaterialsFetch < MATERIALS_CACHE_TTL) {
    return cachedMaterials;
  }
  const materials = await Material.find({ isActive: true });
  if (materials) {
    cachedMaterials = materials;
    lastMaterialsFetch = now;
  }
  return cachedMaterials || [];
};

// LIVE PRICE CALCULATION (Public Safe)
const calculateLivePrice = async (product) => {
  try {
    const todayRate = await getCachedRate();
    if (!todayRate) {
      return { final: 0, mrp: 0, message: "Rate not updated" };
    }

    // DYNAMIC RATE CALCULATION 2025
    const materials = await getCachedMaterials();
    
    let rate = 0;

    // 1. Try Dynamic Lookup (Material + Purity)
    const matDoc = materials.find(m => m.name === product.material);
    if (matDoc) {
      const purityDoc = matDoc.purities.find(p => p.name === product.purity);
      if (purityDoc && purityDoc.rateKey) {
        rate = todayRate.rates[purityDoc.rateKey];
      }
    }

    // 2. Legacy Fallback (Hardcoded map if dynamic fails)
    if (!rate) {
       const rateMap = new Map([
        ["24K", todayRate.rates.gold_24k],
        ["22K", todayRate.rates.gold_22k],
        ["18K", todayRate.rates.gold_18k],
        ["925", todayRate.rates.silver],
        ["SILVER", todayRate.rates.silver],
        ["PLATINUM", todayRate.rates.platinum || 0],
      ]);
      
      const purityUpper = product.purity?.toUpperCase?.();
      rate = rateMap.get(purityUpper);
      
      // Legacy specific silver catch
      if (!rate && product.purity?.toString().includes("925")) {
        rate = todayRate.rates.silver;
      }
    }

    if (!rate) return { final: 0, mrp: 0, message: "Rate not available" };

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
    const gstRate = product.gst_percentage || 3;
    const gst = Math.round((afterDiscount * gstRate) / 100);
    const final = afterDiscount + gst;

    return {
      mrp,
      discount,
      final,
    };
  } catch (error) {
    return { final: 0, mrp: 0, message: "Price error" };
  }
};

// 1. GET ALL PRODUCTS (Listing)
const getAllProducts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      sort = "newest",
      category, // slug (support legacy)
      jewellery_type, // slug (support frontend)
      gender,
      material,
      minPrice,
      maxPrice,
      search,
      occasion, // Add occasion filter
      special_collection, // Add special collection filter
    } = req.query;

    const limitNum = Math.min(parseInt(limit), 50); // Hard cap 50
    const pageNum = Math.max(parseInt(page), 1);

    // STRICT: Backend-only filters
    const filter = { status: "active", is_hosted: true };

    // Handle Category/Type (Slug -> ID)
    const typeSlug = category || jewellery_type;

    if (typeSlug && typeSlug !== 'all') {
      // Try exact slug match first
      let typeDoc = await JewelleryType.findOne({ slug: typeSlug });
      
      // Fallback: try removing/adding 's' for plural/singular variations
      if (!typeDoc) {
        const alternateSlug = typeSlug.endsWith('s') 
          ? typeSlug.slice(0, -1)  // Remove 's': anklets -> anklet
          : typeSlug + 's';         // Add 's': anklet -> anklets
        typeDoc = await JewelleryType.findOne({ slug: alternateSlug });
      }
      
      if (typeDoc) filter.jewellery_type = typeDoc._id;
    }

    // Handle Gender
    if (gender && gender !== 'all') {
        // Case-insensitive match for "Women", "Men", "Kids", "Unisex"
        filter.jewellery_gender = new RegExp(`^${gender}$`, "i");
    }

    // Handle Occasion (case-insensitive, handle slugs)
    if (occasion) {
      // Convert slug to readable format: office-wear -> Office Wear
      const occasionReadable = occasion.split('-').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
      ).join(' ');
      filter.occasion = new RegExp(`^${occasionReadable}$`, "i");
    }

    // Handle Special Collection (case-insensitive, handle slugs)
    if (special_collection) {
      // Convert slug to readable format: zodiac-jewelry -> Zodiac Jewelry
      const collectionReadable = special_collection.split('-').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
      ).join(' ');
      filter.special_collection = new RegExp(`^${collectionReadable}$`, "i");
    }

    if (material) filter.material = new RegExp(material, "i");
    if (search) {
      filter.$or = [
        { name: new RegExp(search, "i") },
        { sku: new RegExp(search, "i") },
      ];
    }

    // Sort Logic (Using weight proxy for price)
    let sortOption = { createdAt: -1 };
    if (sort === "price_asc") sortOption = { weight: 1 };
    else if (sort === "price_desc") sortOption = { weight: -1 };
    else if (sort === "bestseller") sortOption = { soldCount: -1 }; // Future proofing

    const products = await Jewellery.find(filter)
      .populate("jewellery_type", "name slug")
      .sort(sortOption)
      .limit(limitNum)
      .skip((pageNum - 1) * limitNum);

    const total = await Jewellery.countDocuments(filter);

    const safeProducts = await Promise.all(
      products.map(async (p) => {
        const price = await calculateLivePrice(p.toObject());
        return mapProductToDTO(p.toObject(), price);
      })
    );

    res.json({
      success: true,
      data: {
        products: safeProducts,
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(total / limitNum),
          totalCount: total,
          hasNextPage: pageNum < Math.ceil(total / limitNum),
          hasPrevPage: pageNum > 1
        },
        filters: {
          applied: {
            ...(gender && { gender }),
            ...(typeSlug && { jewellery_type: typeSlug }),
            ...(material && { material }),
            ...(minPrice && { minPrice: Number(minPrice) }),
            ...(maxPrice && { maxPrice: Number(maxPrice) }),
          },
          available: {
            types: [],  // TODO: populate from DB if needed
            materials: [],
            purities: [],
            weightRange: { minWeight: 0, maxWeight: 0 }
          }
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// 2. GET SINGLE PRODUCT BY ID (Deprecated for public use, but kept for legacy/internal URL support if needed)
// Use /slug/:slug for SEO
const getProductById = async (req, res) => {
  try {
    const product = await Jewellery.findOne({
      _id: req.params.id,
      status: "active",
      is_hosted: true,
    }).populate("jewellery_type", "name slug");

    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });
    }

    const price = await calculateLivePrice(product.toObject());
    const dto = mapProductToDTO(product.toObject(), price);

    res.json({ success: true, data: dto });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// 3. GET BY SLUG (SEO Friendly)
const getProductBySlug = async (req, res) => {
  try {
    const product = await Jewellery.findOne({
      slug: req.params.slug,
      status: "active",
      is_hosted: true,
    }).populate("jewellery_type", "name slug");

    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });
    }

    const price = await calculateLivePrice(product.toObject());
    const dto = mapProductToDTO(product.toObject(), price);

    res.json({ success: true, data: dto });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// 4. GET RELATED PRODUCTS
const getRelatedProducts = async (req, res) => {
  try {
    const product = await Jewellery.findById(req.params.id);
    if (!product)
      return res.status(404).json({ success: false, message: "Not found" });

    const related = await Jewellery.find({
      jewellery_type: product.jewellery_type,
      _id: { $ne: product._id },
      is_hosted: true,
      status: "active", // STRICT
    })
      .sort({ createdAt: -1 })
      .limit(8)
      .populate("jewellery_type", "name");

    const safeRelated = await Promise.all(
      related.map(async (p) => {
        const price = await calculateLivePrice(p.toObject());
        return mapProductToDTO(p.toObject(), price);
      })
    );

    res.json({ success: true, data: safeRelated });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// 5. GET FILTER OPTIONS (Cached logic to be added in middleware if needed, here we optimize DB call)
const getFilterOptions = async (req, res) => {
  try {
    // Basic filter base
    const filter = { status: "active", is_hosted: true };
    const { category, search } = req.query;

    if (category) {
      const typeDoc = await JewelleryType.findOne({ slug: category });
      if (typeDoc) filter.jewellery_type = typeDoc._id;
    }
    if (search) {
      filter.$or = [
        { name: new RegExp(search, "i") },
        { sku: new RegExp(search, "i") },
      ];
    }

    // Parallel execution for speed
    const [types, materials, purities, stats] = await Promise.all([
      Jewellery.distinct("jewellery_type", filter),
      Jewellery.distinct("material", filter),
      Jewellery.distinct("purity", filter),
      Jewellery.aggregate([
        { $match: filter },
        {
          $group: {
            _id: null,
            minWeight: { $min: "$weight" },
            maxWeight: { $max: "$weight" },
          },
        },
      ]),
    ]);

    // Populate types
    const populatedTypes = await JewelleryType.find({ _id: { $in: types } })
      .select("name slug image")
      .lean();

    res.json({
      success: true,
      filters: {
        types: populatedTypes,
        materials: materials.sort(),
        purities: purities.sort(),
        weightRange: stats[0] || { minWeight: 0, maxWeight: 0 },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// 6. GET NAVIGATION HIERARCHY (Mega Menu)
const getNavigation = async (req, res) => {
  try {
    // Aggregation to find all available Gender -> Type combinations
    // Only shows categories that actually have active, hosted products
    const hierarchy = await Jewellery.aggregate([
      { $match: { status: "active", is_hosted: true } },
      {
        $lookup: {
          from: "jewellerytypes", // Ensure this matches your collection name
          localField: "jewellery_type",
          foreignField: "_id",
          as: "typeInfo",
        },
      },
      { $unwind: "$typeInfo" },
      {
        $group: {
          _id: {
            gender: "$jewellery_gender",
            typeSlug: "$typeInfo.slug",
            typeName: "$typeInfo.name",
          },
        },
      },
      {
        $group: {
          _id: "$_id.gender",
          items: {
            $push: {
              label: "$_id.typeName",
              slug: "$_id.typeSlug",
            },
          },
        },
      },
      { $sort: { _id: -1 } }, // Sort genders (Women, Men, Kids usually)
    ]);

    // Format for frontend
    const navigation = hierarchy.map((group) => ({
      label: group._id, // e.g. "Women"
      slug: group._id.toLowerCase(), // e.g. "women"
      items: group.items.sort((a, b) => a.label.localeCompare(b.label)),
    }));

    // Explicit ordering helper (Optional, to enforce Her -> Him -> Kids)
    const order = ["Women", "Men", "Kids", "Unisex"];
    navigation.sort((a, b) => {
        const idxA = order.indexOf(a.label);
        const idxB = order.indexOf(b.label);
        return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
    });

    res.json({ success: true, navigation });
  } catch (error) {
    console.error("Nav Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  getProductBySlug,
  getFilterOptions,
  getRelatedProducts,
  getNavigation,
};

