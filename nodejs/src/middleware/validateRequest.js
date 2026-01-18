// Temporary placeholder
const validateRequest = (schema) => (req, res, next) => {
  next(); // Skip validation for now
};

module.exports = { validateRequest };
