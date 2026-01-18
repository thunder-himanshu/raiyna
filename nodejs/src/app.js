const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const path = require("path");
const routes = require("./routes/v1");
const { errorHandler } = require("./middleware/errorHandler");
const logger = require("./utils/logger");

// ✅ CORRECT: Uploads is at root level (one level up from src)
const uploadsPath = path.join(__dirname, "..", "uploads");

console.log("📁 Uploads path:", uploadsPath);
console.log(
  "📁 Does uploads path exist?",
  require("fs").existsSync(uploadsPath)
);

const app = express();

// Security & Performance
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// CORS Configuration - STRICT
const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(",").map(origin => origin.trim());

if (!allowedOrigins || allowedOrigins.length === 0) {
  console.error("❌ FATAL: ALLOWED_ORIGINS must be configured in .env");
  console.error("Example: ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173");
  process.exit(1);
}

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, Postman, etc.)
      if (!origin) return callback(null, true);
      
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        logger.warn(`Rejected CORS request from origin: ${origin}`);
        callback(new Error(`Origin ${origin} not allowed by CORS`));
      }
    },
    credentials: true,
  })
);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  message: {
    success: false,
    message: "Too many requests from this IP, please try again later.",
  },
});
app.use(limiter);

// Upload rate limiting
const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: {
    success: false,
    message: "Too many upload requests, please try again later.",
  },
});

// Apply upload limiter to specific routes
app.use("/api/v1/jewellery/create", uploadLimiter);
app.use("/api/v1/jewellery/:id", uploadLimiter);

// Logging
app.use(
  morgan("combined", {
    stream: {
      write: (msg) => logger.info(msg.trim()),
    },
    skip: (req) => req.url === "/health",
  })
);

// Body parser
app.use(
  express.json({
    limit: "50mb",
  })
);
app.use(
  express.urlencoded({
    extended: true,
    limit: "50mb",
  })
);

// ✅ Serve static files from root-level uploads directory
app.use(
  "/uploads",
  express.static(uploadsPath, {
    maxAge: "1d",
    etag: true,
    lastModified: true,
    setHeaders: (res, filePath) => {
      res.set("X-Content-Type-Options", "nosniff");

      if (filePath.includes("thumbnails")) {
        res.set("Cache-Control", "public, max-age=86400");
      } else if (filePath.includes("compressed")) {
        res.set("Cache-Control", "public, max-age=43200");
      } else {
        res.set("Cache-Control", "public, max-age=3600");
      }
    },
  })
);

// Routes
app.use("/api/v1", routes);

// Health check
app.get("/health", (req, res) => {
  const healthcheck = {
    status: "OK",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    environment: process.env.NODE_ENV || "development",
  };
  res.status(200).json(healthcheck);
});

// ✅ Debug route to check uploads structure
app.get("/debug-uploads", (req, res) => {
  const fs = require("fs");

  const scanDirectory = (dir) => {
    const result = {};
    try {
      if (fs.existsSync(dir)) {
        const items = fs.readdirSync(dir);
        items.forEach((item) => {
          const fullPath = path.join(dir, item);
          const stat = fs.statSync(fullPath);
          if (stat.isDirectory()) {
            result[item] = scanDirectory(fullPath);
          } else {
            result[item] = `${(stat.size / 1024).toFixed(2)}KB`;
          }
        });
      }
    } catch (error) {
      result.error = error.message;
    }
    return result;
  };

  const uploadsInfo = {
    uploadsPath,
    exists: fs.existsSync(uploadsPath),
    structure: scanDirectory(uploadsPath),
  };

  res.json(uploadsInfo);
});

// ✅ FIXED: 404 handler - Place this AFTER all other routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// Global error handler - MUST be last
app.use(errorHandler);

module.exports = app;
