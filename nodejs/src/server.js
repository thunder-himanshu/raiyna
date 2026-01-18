// Final correct server.js (when inside src/)
require("dotenv").config();
const app = require("./app");
const { connectDB } = require("./config/db.config");
const logger = require("./utils/logger");

const PORT = process.env.PORT || 5000;

// ===== CRITICAL SECURITY VALIDATION =====
// Validate environment before starting server

// 1. JWT_SECRET validation
if (!process.env.JWT_SECRET) {
  logger.error("FATAL: JWT_SECRET is not defined in environment variables");
  process.exit(1);
}

const MIN_SECRET_LENGTH = 32;
if (process.env.JWT_SECRET.length < MIN_SECRET_LENGTH) {
  logger.error(`FATAL: JWT_SECRET must be at least ${MIN_SECRET_LENGTH} characters long. Current length: ${process.env.JWT_SECRET.length}`);
  logger.error("Use a strong random secret: openssl rand -base64 32");
  process.exit(1);
}

// 2. CORS validation (checked in app.js but double-check here)
if (!process.env.ALLOWED_ORIGINS) {
  logger.error("FATAL: ALLOWED_ORIGINS is not defined. CORS will not work properly.");
  logger.error("Set ALLOWED_ORIGINS in .env (e.g., http://localhost:3000,http://localhost:5173)");
  process.exit(1);
}

logger.info("✅ Security validation passed");
// ===== END SECURITY VALIDATION =====

const startServer = async () => {
  try {
    await connectDB();
    const server = app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });

    process.on("SIGTERM", () => {
      logger.info("SIGTERM received. Shutting down gracefully");
      server.close(() => process.exit(0));
    });
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
