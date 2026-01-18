// src/routes/v1/webhook.routes.js
const router = require("express").Router();
const express = require("express");
const { handleRazorpayWebhook } = require("../../controllers/webhook.controller");

// Important: Razorpay webhooks send raw JSON body
// We need raw body for signature verification
router.post(
  "/razorpay",
  express.json({ verify: (req, res, buf) => { req.rawBody = buf; } }),
  handleRazorpayWebhook
);

module.exports = router;
