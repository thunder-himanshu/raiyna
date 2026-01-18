// src/models/User.model.js
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { BOSS, EMPLOYEE, CUSTOMER } = require("../constants/roles");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    mobile: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false, // Never return password by default
    },
    role: {
      type: String,
      enum: [BOSS, EMPLOYEE, CUSTOMER],
      default: CUSTOMER,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: {
      type: Date,
    },
    avatar: {
      type: String,
      default: "",
    },
    dob: {
      type: String, // Storing as string YYYY-MM-DD for simplicity, or Date
    },
    wishlist: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Jewellery'
    }],
  },
  {
    timestamps: true, // gives createdAt & updatedAt automatically
  }
);

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Hide sensitive fields when converting to JSON
userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  delete user.__v;
  return user;
};

const User = mongoose.model("User", userSchema);

module.exports = User;
