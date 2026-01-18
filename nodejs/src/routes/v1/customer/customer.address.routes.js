// src/routes/v1/customer/customer.address.routes.js
const router = require("express").Router();
const {
  getAddresses,
  getAddress,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
  getDefaultAddress,
} = require("../../../controllers/customer/customer.address.controller");
const { verifyToken } = require("../../../middleware/auth.middleware");

// All address routes require authentication
router.use(verifyToken);

router.get("/", getAddresses);
router.get("/default", getDefaultAddress);
router.get("/:addressId", getAddress);
router.post("/", addAddress);
router.patch("/:addressId", updateAddress);
router.patch("/:addressId/set-default", setDefaultAddress);
router.delete("/:addressId", deleteAddress);

module.exports = router;
