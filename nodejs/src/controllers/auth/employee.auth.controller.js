// src/controllers/auth/employee.auth.controller.js
const User = require("../../models/User.model");
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../../utils/generateToken");

// ==================== EMPLOYEE LOGIN ====================
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res
      .status(400)
      .json({ success: false, message: "Email and password required" });
  }

  try {
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    if (!user.isActive) {
      return res
        .status(403)
        .json({ success: false, message: "Account deactivated" });
    }

    if (user.role !== "employee" && user.role !== "boss") {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    user.lastLoginAt = new Date();
    await user.save({ validateBeforeSave: false });

    const accessToken = generateAccessToken({ id: user._id, role: user.role });
    const refreshToken = generateRefreshToken({ id: user._id });

    res.status(200).json({
      success: true,
      message: "Employee logged in successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      tokens: { accessToken, refreshToken },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==================== BOSS CREATES EMPLOYEE ====================
const createEmployee = async (req, res) => {
  const { name, email, mobile, password } = req.body;

  if (!name || !email || !mobile || !password) {
    return res
      .status(400)
      .json({ success: false, message: "All fields are required" });
  }

  try {
    const existing = await User.findOne({ $or: [{ email }, { mobile }] });
    if (existing) {
      return res
        .status(400)
        .json({ success: false, message: "Email or mobile already exists" });
    }

    const employee = await User.create({
      name,
      email: email.toLowerCase(),
      mobile,
      password,
      role: "employee",
    });

    res.status(201).json({
      success: true,
      message: "Employee created successfully by Boss",
      employee: {
        id: employee._id,
        name: employee.name,
        email: employee.email,
        mobile: employee.mobile,
        role: employee.role,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { login, createEmployee };
