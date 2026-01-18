// src/controllers/auth/customer.auth.controller.js
const User = require("../../models/User.model");
const { CUSTOMER } = require("../../constants/roles");
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../../utils/generateToken");

// ==================== CUSTOMER REGISTER ====================
const register = async (req, res) => {
  try {
    const { name, email, mobile, password } = req.body;

    if (!name || !email || !mobile || !password) {
      return res
        .status(400)
        .json({ success: false, message: "All fields are required" });
    }

    // Check if user exists
    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { mobile }],
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email or mobile number already registered",
      });
    }

    // Create user (Role defaults to CUSTOMER based on model, but we can be explicit)
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      mobile,
      password, // Pre-save hook will hash this
      role: CUSTOMER,
    });

    // Auto-login after register
    const accessToken = generateAccessToken({ id: user._id, role: user.role });
    const refreshToken = generateRefreshToken({ id: user._id });

    // Hide sensitive data
    user.password = undefined;

    res.status(201).json({
      success: true,
      message: "Registration successful! Welcome to SilverSoul.",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        avatar: user.avatar,
        dob: user.dob,
        role: user.role,
        wishlist: user.wishlist || [],
        memberSince: user.createdAt
      },
      tokens: {
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({ success: false, message: "Server error during registration" });
  }
};

// ==================== CUSTOMER LOGIN ====================
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password required" });
    }

    // Find user and select password
    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    if (!user.isActive) {
      return res
        .status(403)
        .json({ success: false, message: "Account is deactivated. Please contact support." });
    }

    // 🔒 SECURITY: Only customers can login to the commercial app
    // Employees and bosses should use the admin panel
    if (user.role !== CUSTOMER) {
      return res.status(403).json({ 
        success: false, 
        message: "Access denied. Please use the admin panel to login." 
      });
    }

    // Update last login
    user.lastLoginAt = new Date();
    await user.save({ validateBeforeSave: false });

    const accessToken = generateAccessToken({ id: user._id, role: user.role });
    const refreshToken = generateRefreshToken({ id: user._id });

    res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        avatar: user.avatar,
        dob: user.dob,
        role: user.role,
        wishlist: user.wishlist || [],
        memberSince: user.createdAt
      },
      tokens: {
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ success: false, message: "Server error during login" });
  }
};

module.exports = {
  register,
  login,
};
