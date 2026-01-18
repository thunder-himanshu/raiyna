// src/controllers/jewellery.controller.js - COMPLETE UPDATED VERSION
const Jewellery = require("../models/Jewellery.model");
const DailyRate = require("../models/DailyRate.model");
const { compressAndSaveImages } = require("../middleware/upload.middleware");
const fs = require("fs");
const path = require("path");

// LIVE PRICE CALCULATION
const calculatePrice = async (product) => {
  try {
    const todayRate = await DailyRate.findOne().sort({ date: -1 });
    console.log("💰 Today's rate object:", todayRate);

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

    console.log("🔄 Lookup results:", {
      purityLookup: purityUpper,
      materialLookup: materialUpper,
      rateFound: ratePerGram,
    });

    if (!ratePerGram) {
      if (purityUpper === "925" || purityUpper.includes("925")) {
        ratePerGram = rates.silver;
        console.log("🔄 Using silver rate for 925 purity");
      } else if (materialUpper.includes("SILVER")) {
        ratePerGram = rates.silver;
        console.log("🔄 Using silver rate for silver material");
      } else if (purityUpper.includes("SILVER")) {
        ratePerGram = rates.silver;
        console.log("🔄 Using silver rate for silver in purity");
      }
    }

    if (!ratePerGram) {
      if (materialUpper.includes("GOLD")) {
        ratePerGram = rates.gold_22k;
        console.log("🔄 Using 22K gold as default for gold material");
      } else if (materialUpper.includes("SILVER")) {
        ratePerGram = rates.silver;
        console.log("🔄 Using silver rate as default for silver material");
      } else if (
        materialUpper.includes("PLATINUM") ||
        materialUpper.includes("PLAT")
      ) {
        ratePerGram = rates.platinum || 0;
        console.log("🔄 Using platinum rate for platinum material");
      }
    }

    console.log("💎 Final rate per gram:", ratePerGram);

    if (!ratePerGram || ratePerGram === 0) {
      return {
        finalPrice: 0,
        mrp: 0,
        message: `No rate found for ${product.material} (${product.purity}). Available rates: Gold-24K:${rates.gold_24k}, 22K:${rates.gold_22k}, Silver:${rates.silver}`,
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

    console.log("🧮 Price Breakdown for Silver 925:", {
      weight: product.weight,
      rate: ratePerGram,
      basePrice,
      makingCharges,
      platingFees,
      additionalCharges,
      mrp,
      discountAmount,
      gstRate,
      gstAmount,
      finalPrice,
    });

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
      message: `Live price calculated for ${product.weight}g ${product.material} ${product.purity}`,
    };
  } catch (error) {
    console.error("💥 Price calculation failed:", error);
    return {
      finalPrice: 0,
      mrp: 0,
      message: "Price calculation error: " + error.message,
    };
  }
};

// CREATE PRODUCT
const createProduct = async (req, res) => {
  try {
    const {
      name,
      jewellery_type,
      jewellery_gender = "unisex",
      plating = "none",
      // New description fields
      shortDescription,
      description,
      features,
      specifications,
      careWarranty,
      // End new fields
      material,
      purity,
      weight,
      making_charges_percentage = 12,
      discount_percentage = 0,
      plating_fees = 0,
      additional_charges = 0,
      gst_percentage = 3,
      jewellery_quantity = 1,
      is_hosted = false,
      occasion = "Daily Wear",
      special_collection = "none",
    } = req.body;

    const OCCASIONS = [
      "Office Wear",
      "Daily Wear",
      "Party Wear",
      "Bridal Silver",
      "Festival Collection",
      "Corporate Gifts",
      "Casual",
      "Formal",
    ];
    const SPECIAL_COLLECTIONS = [
      "none",
      "Indian God Idols",
      "Zodiac Jewelry",
      "Sterling Silver Coins",
      "Couple Bands",
      "Personalized Engravings",
      "Custom Designs",
    ];

    if (
      !name?.trim() ||
      !jewellery_type ||
      !material?.trim() ||
      !purity?.trim() ||
      !weight
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, type, material, purity and weight are required",
      });
    }

    if (weight <= 0) {
      return res.status(400).json({
        success: false,
        message: "Weight must be greater than 0",
      });
    }

    if (occasion && !OCCASIONS.includes(occasion)) {
      return res.status(400).json({
        success: false,
        message: `Invalid occasion. Allowed values: ${OCCASIONS.join(", ")}`,
      });
    }

    if (
      special_collection &&
      !SPECIAL_COLLECTIONS.includes(special_collection)
    ) {
      return res.status(400).json({
        success: false,
        message: `Invalid special_collection. Allowed values: ${SPECIAL_COLLECTIONS.join(
          ", "
        )}`,
      });
    }

    let processedFeatures = [];
    if (features) {
      if (typeof features === "string") {
        try {
          processedFeatures = JSON.parse(features);
        } catch {
          processedFeatures = features
            .split(/[,|\n]/)
            .map((f) => f.trim())
            .filter((f) => f.length > 0);
        }
      } else if (Array.isArray(features)) {
        processedFeatures = features;
      }
    }

    const product = await Jewellery.create({
      name: name.trim(),
      jewellery_type,
      jewellery_gender,
      plating,
      // New description fields
      shortDescription: shortDescription?.trim() || "",
      description: description?.trim() || "",
      features: processedFeatures,
      specifications: specifications?.trim() || "",
      careWarranty: careWarranty?.trim() || "",
      // End new fields
      jewellery_images: [],
      image_versions: [],
      material: material.trim(),
      purity: purity.trim(),
      weight: parseFloat(weight),
      making_charges_percentage: parseFloat(making_charges_percentage),
      discount_percentage: parseFloat(discount_percentage),
      plating_fees: parseFloat(plating_fees),
      additional_charges: parseFloat(additional_charges),
      gst_percentage: parseFloat(gst_percentage),
      jewellery_quantity: parseInt(jewellery_quantity),
      is_hosted: Boolean(is_hosted),
      occasion,
      special_collection,
      createdBy: req.user.id,
    });

    let processedImages = [];
    if (req.uploadedFiles && req.uploadedFiles.length > 0) {
      console.log(
        `🖼️ Processing ${req.uploadedFiles.length} images for product ${product._id}...`
      );

      for (const file of req.uploadedFiles) {
        try {
          const imagePaths = await compressAndSaveImages(
            file.buffer,
            product._id.toString(),
            file.originalname
          );

          processedImages.push({
            original: imagePaths.original,
            compressed: imagePaths.compressed,
            thumbnail: imagePaths.thumbnail,
            filename: path.basename(imagePaths.original),
          });
        } catch (error) {
          console.error(
            `❌ Failed to process image ${file.originalname}:`,
            error
          );
        }
      }

      if (processedImages.length > 0) {
        product.jewellery_images = processedImages.map((img) => img.compressed);
        product.image_versions = processedImages;
        await product.save();
      }
    }

    const price = await calculatePrice(product);

    res.status(201).json({
      success: true,
      message: "Product created successfully!",
      product: {
        ...product.toObject(),
        price,
        images: processedImages,
      },
    });
  } catch (error) {
    console.error("💥 Product creation error:", error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Product with similar details already exists",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE PRODUCT
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = { ...req.body };

    delete updates.createdBy;
    delete updates._id;

    const OCCASIONS = [
      "Office Wear",
      "Daily Wear",
      "Party Wear",
      "Bridal Silver",
      "Festival Collection",
      "Corporate Gifts",
      "Casual",
      "Formal",
    ];
    const SPECIAL_COLLECTIONS = [
      "none",
      "Indian God Idols",
      "Zodiac Jewelry",
      "Sterling Silver Coins",
      "Couple Bands",
      "Custom Designs",
    ];

    if (updates.occasion && !OCCASIONS.includes(updates.occasion)) {
      return res.status(400).json({
        success: false,
        message: `Invalid occasion. Allowed values: ${OCCASIONS.join(", ")}`,
      });
    }

    if (
      updates.special_collection &&
      !SPECIAL_COLLECTIONS.includes(updates.special_collection)
    ) {
      return res.status(400).json({
        success: false,
        message: `Invalid special_collection. Allowed values: ${SPECIAL_COLLECTIONS.join(
          ", "
        )}`,
      });
    }

    if (updates.features) {
      if (typeof updates.features === "string") {
        try {
          updates.features = JSON.parse(updates.features);
        } catch {
          updates.features = updates.features
            .split(/[,|\n]/)
            .map((f) => f.trim())
            .filter((f) => f.length > 0);
        }
      }
    }

    const existingProduct = await Jewellery.findById(id);
    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (req.uploadedFiles && req.uploadedFiles.length > 0) {
      console.log(
        `🖼️ Processing ${req.uploadedFiles.length} new images for product ${id}...`
      );

      const newProcessedImages = [];

      for (const file of req.uploadedFiles) {
        try {
          const imagePaths = await compressAndSaveImages(
            file.buffer,
            id,
            file.originalname
          );

          newProcessedImages.push({
            original: imagePaths.original,
            compressed: imagePaths.compressed,
            thumbnail: imagePaths.thumbnail,
            filename: path.basename(imagePaths.original),
          });
        } catch (error) {
          console.error(
            `❌ Failed to process new image ${file.originalname}:`,
            error
          );
        }
      }

      const existingImages = existingProduct.jewellery_images || [];
      const newCompressedImages = newProcessedImages.map(
        (img) => img.compressed
      );

      updates.jewellery_images = [...existingImages, ...newCompressedImages];

      const existingVersions = existingProduct.image_versions || [];
      updates.image_versions = [...existingVersions, ...newProcessedImages];
    }

    if (updates.weight) updates.weight = parseFloat(updates.weight);
    if (updates.making_charges_percentage)
      updates.making_charges_percentage = parseFloat(
        updates.making_charges_percentage
      );
    if (updates.discount_percentage)
      updates.discount_percentage = parseFloat(updates.discount_percentage);
    if (updates.plating_fees)
      updates.plating_fees = parseFloat(updates.plating_fees);
    if (updates.additional_charges)
      updates.additional_charges = parseFloat(updates.additional_charges);
    if (updates.gst_percentage)
      updates.gst_percentage = parseFloat(updates.gst_percentage);
    if (updates.jewellery_quantity)
      updates.jewellery_quantity = parseInt(updates.jewellery_quantity);

    if (updates.shortDescription)
      updates.shortDescription = updates.shortDescription.trim();
    if (updates.description) updates.description = updates.description.trim();
    if (updates.specifications)
      updates.specifications = updates.specifications.trim();
    if (updates.careWarranty)
      updates.careWarranty = updates.careWarranty.trim();

    const product = await Jewellery.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate("jewellery_type", "name");

    const price = await calculatePrice(product);

    res.json({
      success: true,
      message: "Product updated successfully!",
      product: { ...product.toObject(), price },
    });
  } catch (error) {
    console.error("Update error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE PRODUCT IMAGE
const deleteProductImage = async (req, res) => {
  try {
    const { id, imageId } = req.params;

    const product = await Jewellery.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const imageToDelete = product.image_versions?.find((img) =>
      img.filename.includes(imageId)
    );

    if (imageToDelete) {
      const deleteFile = (filePath) => {
        const fullPath = path.join(__dirname, "..", filePath);
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      };

      deleteFile(imageToDelete.original);
      deleteFile(imageToDelete.compressed);
      deleteFile(imageToDelete.thumbnail);

      product.jewellery_images = product.jewellery_images.filter(
        (img) => img !== imageToDelete.compressed
      );
      product.image_versions = product.image_versions.filter(
        (img) => img.filename !== imageToDelete.filename
      );

      await product.save();
    }

    res.json({
      success: true,
      message: "Image deleted successfully",
      product,
    });
  } catch (error) {
    console.error("Delete image error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// UPDATE HOSTING STATUS
const updateHostingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_hosted } = req.body;

    if (typeof is_hosted !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "is_hosted must be a boolean value (true/false)",
      });
    }

    const product = await Jewellery.findByIdAndUpdate(
      id,
      { is_hosted },
      { new: true, runValidators: true }
    )
      .populate("jewellery_type", "name")
      .populate("createdBy", "name");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const price = await calculatePrice(product.toObject());

    res.json({
      success: true,
      message: `Product ${is_hosted ? "hosted" : "unhosted"} successfully!`,
      product: {
        ...product.toObject(),
        price,
      },
    });
  } catch (error) {
    console.error("💥 Update hosting status error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update hosting status",
    });
  }
};

// GET ALL PRODUCTS
const getAllProducts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      jewellery_type,
      material,
      purity,
      is_hosted,
      occasion,
      special_collection,
      min_weight,
      max_weight,
      min_price,
      max_price,
      sort_by = "createdAt",
      sort_order = "desc",
      status = "active",
    } = req.query;

    const filter = { status };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { shortDescription: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { specifications: { $regex: search, $options: "i" } },
        { careWarranty: { $regex: search, $options: "i" } },
        { sku: { $regex: search, $options: "i" } },
      ];
    }

    if (jewellery_type) {
      filter.jewellery_type = jewellery_type;
    }

    if (material) {
      filter.material = { $regex: material, $options: "i" };
    }

    if (purity) {
      filter.purity = { $regex: purity, $options: "i" };
    }

    if (is_hosted !== undefined) {
      filter.is_hosted = is_hosted === "true";
    }

    if (occasion) {
      filter.occasion = occasion;
    }

    if (special_collection && special_collection !== "none") {
      filter.special_collection = special_collection;
    }

    if (min_weight || max_weight) {
      filter.weight = {};
      if (min_weight) filter.weight.$gte = parseFloat(min_weight);
      if (max_weight) filter.weight.$lte = parseFloat(max_weight);
    }

    const sortConfig = {};
    const allowedSortFields = [
      "createdAt",
      "updatedAt",
      "name",
      "weight",
      "averageRating",
      "price",
    ];

    if (allowedSortFields.includes(sort_by)) {
      if (sort_by === "price") {
        sortConfig["createdAt"] = sort_order === "desc" ? -1 : 1;
      } else {
        sortConfig[sort_by] = sort_order === "desc" ? -1 : 1;
      }
    } else {
      sortConfig["createdAt"] = -1;
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const totalCount = await Jewellery.countDocuments(filter);

    const products = await Jewellery.find(filter)
      .populate({
        path: "jewellery_type",
        select: "name _id",
        model: "JewelleryType",
      })
      .populate("createdBy", "name email")
      .sort(sortConfig)
      .skip(skip)
      .limit(limitNum);

    const productsWithPrice = await Promise.all(
      products.map(async (product) => {
        try {
          const priceData = await calculatePrice(product.toObject());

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
            message: priceData.message,
          };

          return {
            ...product.toObject(),
            price,
            inStock: product.jewellery_quantity > 0,
          };
        } catch (error) {
          console.error(
            `❌ Error calculating price for product ${product._id}:`,
            error
          );
          return {
            ...product.toObject(),
            price: {
              final: 0,
              mrp: 0,
              message: "Price calculation failed",
            },
            inStock: product.jewellery_quantity > 0,
          };
        }
      })
    );

    let filteredProducts = productsWithPrice;
    if (min_price || max_price) {
      filteredProducts = productsWithPrice.filter((product) => {
        const price = product.price.final;
        if (min_price && price < parseFloat(min_price)) return false;
        if (max_price && price > parseFloat(max_price)) return false;
        return true;
      });
    }

    if (sort_by === "price") {
      filteredProducts.sort((a, b) => {
        return sort_order === "desc"
          ? b.price.final - a.price.final
          : a.price.final - b.price.final;
      });
    }

    const totalPages = Math.ceil(totalCount / limitNum);
    const hasNextPage = pageNum < totalPages;
    const hasPrevPage = pageNum > 1;

    res.json({
      success: true,
      data: {
        products: filteredProducts,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalCount,
          hasNextPage,
          hasPrevPage,
          limit: limitNum,
        },
        filters: {
          applied: {
            search,
            jewellery_type,
            material,
            purity,
            is_hosted,
            occasion,
            special_collection,
            min_weight,
            max_weight,
            min_price,
            max_price,
            status,
          },
          available: await getAvailableFilters(),
        },
      },
    });
  } catch (err) {
    console.error("💥 Get products error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to load products",
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

// HELPER: Get available filter options
const getAvailableFilters = async () => {
  try {
    const [
      types,
      materials,
      purities,
      occasions,
      specialCollections,
      hostedCount,
      notHostedCount,
      totalCount,
    ] = await Promise.all([
      Jewellery.distinct("jewellery_type"),
      Jewellery.distinct("material").then((arr) => arr.filter(Boolean)),
      Jewellery.distinct("purity").then((arr) => arr.filter(Boolean)),
      Jewellery.distinct("occasion").then((arr) => arr.filter(Boolean)),
      Jewellery.distinct("special_collection").then((arr) =>
        arr.filter(Boolean)
      ),
      Jewellery.countDocuments({ is_hosted: true, status: "active" }),
      Jewellery.countDocuments({ is_hosted: false, status: "active" }),
      Jewellery.countDocuments({ status: "active" }),
    ]);

    return {
      jewellery_types: types,
      materials,
      purities,
      occasions,
      special_collections: specialCollections,
      hosting_status: {
        hosted: hostedCount,
        not_hosted: notHostedCount,
        all: totalCount,
      },
      weight_range: {
        min: await Jewellery.find({ status: "active" })
          .sort({ weight: 1 })
          .limit(1)
          .then((rows) => rows[0]?.weight || 0),
        max: await Jewellery.find({ status: "active" })
          .sort({ weight: -1 })
          .limit(1)
          .then((rows) => rows[0]?.weight || 0),
      },
    };
  } catch (error) {
    console.error("Error getting available filters:", error);
    return {};
  }
};

// GET FILTER OPTIONS
const getFilterOptions = async (req, res) => {
  try {
    const filters = await getAvailableFilters();

    res.json({
      success: true,
      data: filters,
    });
  } catch (error) {
    console.error("Error getting filter options:", error);
    res.status(500).json({
      success: false,
      message: "Failed to load filter options",
    });
  }
};

// GET SINGLE PRODUCT
const getProductById = async (req, res) => {
  try {
    const product = await Jewellery.findById(req.params.id)
      .populate({
        path: "jewellery_type",
        select: "name _id",
        model: "JewelleryType",
      })
      .populate("createdBy", "name email");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const price = await calculatePrice(product.toObject());

    res.json({
      success: true,
      product: {
        ...product.toObject(),
        price,
        inStock: product.jewellery_quantity > 0,
      },
    });
  } catch (err) {
    console.error("💥 Get product error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to load product",
    });
  }
};

// GET PRODUCTS BY TYPE
const getProductsByType = async (req, res) => {
  try {
    const { typeId } = req.params;
    const { limit = 10 } = req.query;

    const products = await Jewellery.find({
      jewellery_type: typeId,
      status: "active",
    })
      .populate("jewellery_type", "name")
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const productsWithPrice = await Promise.all(
      products.map(async (product) => {
        const priceData = await calculatePrice(product.toObject());
        return {
          ...product.toObject(),
          price: {
            final: priceData.finalPrice || 0,
            mrp: priceData.mrp || 0,
          },
          inStock: product.jewellery_quantity > 0,
        };
      })
    );

    res.json({
      success: true,
      data: productsWithPrice,
    });
  } catch (error) {
    console.error("Get products by type error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to load products",
    });
  }
};

// UPDATE PRODUCT STATUS
const updateProductStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["active", "inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be 'active' or 'inactive'",
      });
    }

    const product = await Jewellery.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    ).populate("jewellery_type", "name");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.json({
      success: true,
      message: `Product status updated to ${status}`,
      product,
    });
  } catch (error) {
    console.error("Update status error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update product status",
    });
  }
};

// DELETE PRODUCT
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Jewellery.findByIdAndUpdate(
      id,
      { status: "inactive" },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.json({
      success: true,
      message: "Product deleted successfully (marked as inactive)",
      product,
    });
  } catch (error) {
    console.error("Delete product error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete product",
    });
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  updateHostingStatus,
  deleteProductImage,
  getFilterOptions,
  getProductsByType,
  updateProductStatus,
  deleteProduct,
};
