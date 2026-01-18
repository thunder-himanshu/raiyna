// src/routes/v1/admin.routes.js
const { Router } = require("express");
const router = Router();
const employeeController = require("../../controllers/admin/employee.controller");
const { verifyToken, isBossOnly } = require("../../middleware/auth.middleware");

// All routes below are protected + Boss only
router.use(verifyToken, isBossOnly);

router.get("/employees", employeeController.getAllEmployees);
router.patch(
  "/employees/:employeeId/block",
  employeeController.toggleBlockEmployee
);
router.delete("/employees/:employeeId", employeeController.deleteEmployee);

module.exports = router;
