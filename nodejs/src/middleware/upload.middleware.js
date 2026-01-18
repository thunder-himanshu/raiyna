const multer = require("multer");
const sharp = require("sharp");
const path = require("path");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");

// ✅ CORRECT: Uploads is at root level
const baseUploadsPath = path.join(process.cwd(), "uploads");

// Ensure upload directories exist
const createUploadDirs = () => {
  const dirs = [
    "temp",
    "products/original",
    "products/compressed",
    "products/thumbnails",
  ];

  dirs.forEach((dir) => {
    const fullPath = path.join(baseUploadsPath, dir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
      console.log(`✅ Created directory: ${fullPath}`);
    }
  });
};
createUploadDirs();

// Multer configuration for temporary storage
const storage = multer.memoryStorage();

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max file size
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed!"), false);
    }
  },
});

// Compression function with multiple sizes - UPDATED FOR ROOT LEVEL
const compressAndSaveImages = async (buffer, productId, originalFilename) => {
  try {
    const fileExtension = path.extname(originalFilename).toLowerCase();
    const uniqueId = uuidv4().slice(0, 8);

    // Generate unique filenames using product ID
    const filenameBase = `${productId}_${uniqueId}`;

    const imagePaths = {
      original: "",
      compressed: "",
      thumbnail: "",
    };

    // ✅ 1. Save original image - ROOT LEVEL PATH
    const originalPath = path.join(
      baseUploadsPath,
      "products",
      "original",
      `${filenameBase}${fileExtension}`
    );

    await sharp(buffer)
      .resize(1200, 1200, {
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({
        quality: 85,
        progressive: true,
        force: fileExtension !== ".jpg",
      })
      .toFile(originalPath);

    imagePaths.original = `/uploads/products/original/${filenameBase}${fileExtension}`;

    // ✅ 2. Compressed version - ROOT LEVEL PATH
    const compressedPath = path.join(
      baseUploadsPath,
      "products",
      "compressed",
      `${filenameBase}_compressed${fileExtension}`
    );

    await sharp(buffer)
      .resize(800, 800, {
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({
        quality: 75,
        progressive: true,
        force: true,
      })
      .toFile(compressedPath);

    imagePaths.compressed = `/uploads/products/compressed/${filenameBase}_compressed${fileExtension}`;

    // ✅ 3. Thumbnail version - ROOT LEVEL PATH
    const thumbnailPath = path.join(
      baseUploadsPath,
      "products",
      "thumbnails",
      `${filenameBase}_thumbnail${fileExtension}`
    );

    await sharp(buffer)
      .resize(400, 400, {
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({
        quality: 65,
        progressive: true,
        force: true,
      })
      .toFile(thumbnailPath);

    imagePaths.thumbnail = `/uploads/products/thumbnails/${filenameBase}_thumbnail${fileExtension}`;

    // Get file sizes
    const stats = {
      original: fs.statSync(originalPath).size,
      compressed: fs.statSync(compressedPath).size,
      thumbnail: fs.statSync(thumbnailPath).size,
    };

    console.log("📁 Image sizes saved:", {
      original: `${(stats.original / 1024).toFixed(2)}KB`,
      compressed: `${(stats.compressed / 1024).toFixed(2)}KB`,
      thumbnail: `${(stats.thumbnail / 1024).toFixed(2)}KB`,
      paths: imagePaths,
    });

    return imagePaths;
  } catch (error) {
    console.error("❌ Image compression error:", error);
    throw new Error("Failed to process images");
  }
};

// Multiple file upload middleware
const uploadProductImages = upload.array("jewellery_images", 10);

// Middleware to handle image processing
const processProductImages = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return next();
    }

    console.log(`🖼️ Processing ${req.files.length} images...`);
    req.uploadedFiles = req.files;
    next();
  } catch (error) {
    console.error("❌ Image processing middleware error:", error);
    res.status(500).json({
      success: false,
      message: "Image upload failed",
    });
  }
};

module.exports = {
  uploadProductImages,
  processProductImages,
  compressAndSaveImages,
};
