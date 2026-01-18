const AuditLog = require("../models/AuditLog.model");

/**
 * Creates an audit log entry.
 * @param {Object} params
 * @param {string} params.action - The action performed (e.g. UPDATE_PRODUCT).
 * @param {string} params.targetId - ID of the modified document.
 * @param {string} params.performedBy - ID of the user performing the action.
 * @param {Object} [params.changes] - Object describing changes { field: { from, to } }.
 * @param {string} [params.targetModel="Jewellery"] - Model name.
 * @param {Object} [params.metadata] - Additional info.
 */
const logAudit = async ({
  action,
  targetId,
  performedBy,
  changes = {},
  targetModel = "Jewellery",
  metadata = {},
}) => {
  try {
    await AuditLog.create({
      action,
      targetId,
      performedBy,
      changes,
      targetModel,
      metadata,
    });
  } catch (error) {
    console.error("❌ Failed to create audit log:", error);
    // Silent fail to not block main operation
  }
};

module.exports = { logAudit };
