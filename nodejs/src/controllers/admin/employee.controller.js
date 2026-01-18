// src/controllers/admin/employee.controller.js
const User = require("../../models/User.model");

// GET: Boss views all employees
const getAllEmployees = async (req, res) => {
  try {
    const employees = await User.find({ role: "employee" })
      .select("-password -__v")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: employees.length,
      employees,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH: Block or Unblock employee
const toggleBlockEmployee = async (req, res) => {
  const { employeeId } = req.params;
  const { isActive } = req.body; // true = unblock, false = block

  try {
    const employee = await User.findOne({ _id: employeeId, role: "employee" });
    if (!employee) {
      return res
        .status(404)
        .json({ success: false, message: "Employee not found" });
    }

    employee.isActive = isActive;
    await employee.save();

    res.status(200).json({
      success: true,
      message: isActive ? "Employee unblocked" : "Employee blocked",
      employee: {
        id: employee._id,
        name: employee.name,
        email: employee.email,
        isActive: employee.isActive,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE: Permanently delete employee
const deleteEmployee = async (req, res) => {
  const { employeeId } = req.params;

  try {
    const employee = await User.findOneAndDelete({
      _id: employeeId,
      role: "employee",
    });
    if (!employee) {
      return res
        .status(404)
        .json({ success: false, message: "Employee not found" });
    }

    res.status(200).json({
      success: true,
      message: "Employee deleted permanently",
      deletedEmployee: {
        id: employee._id,
        name: employee.name,
        email: employee.email,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllEmployees,
  toggleBlockEmployee,
  deleteEmployee,
};
