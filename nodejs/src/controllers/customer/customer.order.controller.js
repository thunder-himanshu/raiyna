// src/controllers/customer/customer.order.controller.js
const Order = require("../../models/Order.model");
const PaymentTransaction = require("../../models/PaymentTransaction.model");
const Cart = require("../../models/Cart.model");
const Jewellery = require("../../models/Jewellery.model");
const { createRazorpayOrder, verifyPaymentSignature } = require("../../utils/razorpay.utils");

/**
 * POST /api/v1/customer/orders
 * Create order from cart and initialize payment
 */
const createOrder = async (req, res) => {
  try {
    const { shipping_address, payment_method = "razorpay", notes } = req.body;
    const userId = req.user.id;

    // 1. Validate shipping address
    if (!shipping_address) {
      return res.status(400).json({
        success: false,
        message: "Shipping address is required",
      });
    }

    const requiredFields = ["name", "phone", "address", "city", "state", "pincode"];
    for (const field of requiredFields) {
      if (!shipping_address[field]) {
        return res.status(400).json({
          success: false,
          message: `Shipping address ${field} is required`,
        });
      }
    }

    // 2. Get user's cart
    const cart = await Cart.findOne({ user: userId }).populate({
      path: "items.product",
      select: "name slug material purity weight images jewellery_images sku status is_hosted jewellery_quantity jewellery_type",
      populate: { path: "jewellery_type", select: "name slug" },
    });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty",
      });
    }

    // 3. Validate all products are available
    const validationErrors = [];
    for (const item of cart.items) {
      const product = item.product;

      if (!product) {
        validationErrors.push(`Product no longer exists`);
        continue;
      }

      if (product.status !== "active") {
        validationErrors.push(`${product.name} is no longer active`);
      }

      if (!product.is_hosted) {
        validationErrors.push(`${product.name} is not available for purchase`);
      }

      if (product.jewellery_quantity < item.quantity) {
        validationErrors.push(
          `Insufficient stock for ${product.name}. Available: ${product.jewellery_quantity}, Requested: ${item.quantity}`
        );
      }
    }

    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Some items in your cart are unavailable",
        errors: validationErrors,
      });
    }

    // 4. Calculate pricing from cart
    const subtotal = cart.subtotal; // Uses cart's locked prices
    const shipping = subtotal > 5000 ? 0 : 500; // Free shipping above ₹5000
    const tax = 0; // Tax already included in product price
    const discount = 0; // TODO: Apply coupon discounts
    const total = subtotal + shipping - discount;

    // 5. Generate unique order number
    const orderNumber = await Order.generateOrderNumber();

    // 6. Prepare order items with product snapshots
    const orderItems = cart.items.map((item) => {
      const product = item.product;
      return {
        product: product._id,
        quantity: item.quantity,
        price_at_order: item.price_at_add, // Use cart's locked price
        product_snapshot: {
          name: product.name,
          slug: product.slug,
          material: product.material,
          purity: product.purity,
          weight: product.weight,
          images: product.jewellery_images || product.images || [],
          sku: product.sku,
        },
      };
    });

    // 7. Create Razorpay order (if not COD)
    let razorpayOrder = null;
    if (payment_method === "razorpay") {
      try {
        razorpayOrder = await createRazorpayOrder(
          total * 100, // Convert to paise
          "INR",
          {
            order_number: orderNumber,
            user_id: userId.toString(),
          }
        );
      } catch (error) {
        console.error("Razorpay order creation failed:", error);
        return res.status(502).json({
          success: false,
          message: "Payment gateway error. Please try again.",
          error: process.env.NODE_ENV === "development" ? error.message : undefined,
        });
      }
    }

    // 8. Create Order in database
    const order = await Order.create({
      order_number: orderNumber,
      user: userId,
      items: orderItems,
      shipping_address: {
        ...shipping_address,
        country: shipping_address.country || "India",
      },
      pricing: {
        subtotal,
        shipping,
        tax,
        discount,
        total,
      },
      payment_method,
      payment_status: "pending",
      order_status: "pending",
      razorpay_order_id: razorpayOrder?.id || null,
      stock_reserved: false, // Will be updated after stock reservation
      notes: notes || "",
    });

    // 9. Reserve stock (decrease jewellery_quantity)
    try {
      for (const item of cart.items) {
        await Jewellery.findByIdAndUpdate(item.product._id, {
          $inc: { jewellery_quantity: -item.quantity },
        });
      }

      // Mark stock as reserved
      order.stock_reserved = true;
      await order.save();
    } catch (error) {
      console.error("Stock reservation failed:", error);
      // Rollback: delete order
      await Order.findByIdAndDelete(order._id);
      return res.status(500).json({
        success: false,
        message: "Failed to reserve stock. Please try again.",
      });
    }

    // 10. Create PaymentTransaction
    const transaction = await PaymentTransaction.create({
      order: order._id,
      gateway: payment_method,
      amount: total * 100, // paise
      currency: "INR",
      razorpay_order_id: razorpayOrder?.id || null,
      status: "created",
      ip_address: req.ip,
      user_agent: req.headers["user-agent"],
    });

    // 11. Clear cart
    cart.items = [];
    await cart.save();

    // 12. Prepare response
    const response = {
      success: true,
      message: "Order created successfully",
      data: {
        order: {
          _id: order._id,
          order_number: order.order_number,
          total: order.pricing.total,
          payment_status: order.payment_status,
          order_status: order.order_status,
          items: order.items.length,
        },
      },
    };

    // 13. Add Razorpay details if applicable
    if (payment_method === "razorpay" && razorpayOrder) {
      response.data.razorpay = {
        order_id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        key: process.env.RAZORPAY_KEY_ID,
      };
    }

    res.status(201).json(response);
  } catch (error) {
    console.error("Create order error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create order",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

/**
 * GET /api/v1/customer/orders
 * List user's orders
 */
const getOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const userId = req.user.id;

    const filter = { user: userId };
    if (status && status !== "all") {
      filter.order_status = status;
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .select("-items.product_snapshot -admin_notes")
        .sort({ createdAt: -1 })
        .limit(limitNum)
        .skip(skip),
      Order.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(total / limitNum),
          totalOrders: total,
          hasNextPage: pageNum < Math.ceil(total / limitNum),
          hasPrevPage: pageNum > 1,
        },
      },
    });
  } catch (error) {
    console.error("Get orders error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
    });
  }
};

/**
 * GET /api/v1/customer/orders/:id
 * Get order details
 */
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const order = await Order.findOne({ _id: id, user: userId }).populate({
      path: "items.product",
      select: "name slug images",
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Get payment transaction
    const transaction = await PaymentTransaction.findOne({ order: order._id })
      .select("-gateway_response -webhook_signature")
      .lean();

    res.json({
      success: true,
      data: {
        order,
        payment: transaction,
      },
    });
  } catch (error) {
    console.error("Get order error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch order details",
    });
  }
};

/**
 * POST /api/v1/customer/orders/:id/verify-payment
 * Verify Razorpay payment and update order status
 */
const verifyPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const userId = req.user.id;

    // 1. Validate input
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Missing payment details",
      });
    }

    // 2. Find order (ensure it belongs to authenticated user)
    const order = await Order.findOne({ _id: id, user: userId });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // 3. Check if payment already verified (idempotency)
    if (order.payment_status === "paid") {
      return res.json({
        success: true,
        message: "Payment already verified",
        data: { order },
      });
    }

    // 4. Find payment transaction
    const transaction = await PaymentTransaction.findOne({
      order: order._id,
      razorpay_order_id,
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Payment transaction not found",
      });
    }

    // 5. Check if payment already processed (idempotency at transaction level)
    if (transaction.razorpay_payment_id) {
      // Payment ID already recorded - check if it's the same
      if (transaction.razorpay_payment_id === razorpay_payment_id) {
        return res.json({
          success: true,
          message: "Payment already processed",
          data: { order },
        });
      } else {
        return res.status(400).json({
          success: false,
          message: "Payment mismatch - order already paid with different payment",
        });
      }
    }

    // 6. Verify Razorpay signature
    const isValid = verifyPaymentSignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );

    if (!isValid) {
      // Mark payment as failed
      transaction.status = "failed";
      transaction.failure_reason = "Invalid signature";
      await transaction.save();

      return res.status(400).json({
        success: false,
        message: "Payment verification failed - invalid signature",
      });
    }

    // 7. Update payment transaction
    transaction.razorpay_payment_id = razorpay_payment_id;
    transaction.razorpay_signature = razorpay_signature;
    transaction.status = "success";
    await transaction.save();

    // 8. Update order
    order.payment_status = "paid";
    order.order_status = "confirmed";
    order.payment_id = razorpay_payment_id;
    order.stock_deducted = true; // Stock already reduced during order creation
    await order.save();

    // 9. Return success
    res.json({
      success: true,
      message: "Payment verified successfully",
      data: {
        order: {
          _id: order._id,
          order_number: order.order_number,
          payment_status: order.payment_status,
          order_status: order.order_status,
          total: order.pricing.total,
        },
      },
    });
  } catch (error) {
    console.error("Verify payment error:", error);
    res.status(500).json({
      success: false,
      message: "Payment verification failed",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  verifyPayment,
};
