const Material = require("../models/Material.model");

// Create a new material
exports.createMaterial = async (req, res) => {
  try {
    const { name, purities } = req.body;

    const existing = await Material.findOne({ name });
    if (existing) {
      return res.status(400).json({ message: "Material already exists" });
    }

    const material = await Material.create({
      name,
      purities: purities || [],
    });

    res.status(201).json({ success: true, material });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all materials
exports.getAllMaterials = async (req, res) => {
  try {
    const materials = await Material.find({ isActive: true }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, materials });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update material (add/remove purities)
exports.updateMaterial = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, purities, isActive } = req.body;

    const material = await Material.findByIdAndUpdate(
      id,
      { name, purities, isActive },
      { new: true }
    );

    if (!material) {
      return res.status(404).json({ message: "Material not found" });
    }

    res.status(200).json({ success: true, material });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete material
exports.deleteMaterial = async (req, res) => {
  try {
    const { id } = req.params;
    await Material.findByIdAndDelete(id);
    res.status(200).json({ success: true, message: "Material deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
