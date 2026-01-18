const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      enum: [
        "CREATE_PRODUCT",
        "UPDATE_PRODUCT",
        "DELETE_PRODUCT",
        "PUBLISH_PRODUCT",
        "UNPUBLISH_PRODUCT",
        "DELETE_IMAGE",
        "UPLOAD_IMAGE",
        "BULK_OPERATION",
      ],
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: "targetModel",
    },
    targetModel: {
      type: String,
      required: true,
      enum: ["Jewellery", "JewelleryType", "User"],
      default: "Jewellery",
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    changes: {
      type: Map,
      of: new mongoose.Schema(
        {
          from: mongoose.Schema.Types.Mixed,
          to: mongoose.Schema.Types.Mixed,
        },
        { _id: false }
      ),
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed, // For storing extra info like IP, UserAgent, etc.
    },
  },
  { timestamps: true }
);

// Index for fast querying logs by product or user
auditLogSchema.index({ targetId: 1, createdAt: -1 });
auditLogSchema.index({ performedBy: 1, createdAt: -1 });

module.exports = mongoose.model("AuditLog", auditLogSchema);
