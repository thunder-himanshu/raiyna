const jwt = require("jsonwebtoken");
const User = require("../models/User.model");

const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ success: false, message: "Access token required" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user)
      return res.status(401).json({ success: false, message: "Invalid token" });

    req.user = user;
    next();
  } catch (error) {
    return res
      .status(401)
      .json({ success: false, message: "Token expired or invalid" });
  }
};

const isBossOnly = (req, res, next) => {
  if (req.user.role !== "boss") {
    return res
      .status(403)
      .json({ success: false, message: "Boss access only" });
  }
  next();
};

// Middleware to allow only Boss and Employee (admin staff)
const isAdminStaff = (req, res, next) => {
  if (req.user.role !== "boss" && req.user.role !== "employee") {
    return res
      .status(403)
      .json({ success: false, message: "Admin access only" });
  }
  next();
};

// Middleware to allow only Customers
const isCustomerOnly = (req, res, next) => {
  if (req.user.role !== "customer") {
    return res
      .status(403)
      .json({ success: false, message: "Customer access only" });
  }
  next();
};

module.exports = { verifyToken, isBossOnly, isAdminStaff, isCustomerOnly };
