const { Router } = require("express");
const router = Router();
const profileController = require("../../../controllers/customer/customer.profile.controller");
const { verifyToken, isCustomerOnly } = require("../../../middleware/auth.middleware");

// All routes here are protected and for customers only
router.use(verifyToken, isCustomerOnly);

router.get("/", profileController.getProfile);
router.put("/", profileController.updateProfile);

module.exports = router;
