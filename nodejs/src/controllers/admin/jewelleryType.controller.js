// src/controllers/admin/jewelleryType.controller.js
const JewelleryType = require("../../models/JewelleryType.model");

// CREATE - Only Boss
const createType = async (req, res) => {
  const { name, description } = req.body;

  try {
    const existing = await JewelleryType.findOne({ name: name.toUpperCase() });
    if (existing) {
      return res
        .status(400)
        .json({
          success: false,
          message: "This jewellery type already exists",
        });
    }

    const newType = await JewelleryType.create({
      name: name.toUpperCase(),
      description,
      createdBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Jewellery type created successfully",
      type: newType,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET ALL - For dropdown (Boss + Employee)
const getAllTypes = async (req, res) => {
  try {
    const types = await JewelleryType.find({ isActive: true })
      .select("name slug description")
      .sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: types.length,
      types,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createType, getAllTypes };
