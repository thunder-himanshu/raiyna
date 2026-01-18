// src/utils/slugUtils.js

/**
 * Generate URL-safe slug from text
 * @param {string} text - Text to convert to slug
 * @returns {string} - URL-safe slug
 */
function toSlug(text) {
  if (!text) return '';
  
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')  // Remove special characters
    .replace(/[\s_]+/g, '-')    // Replace spaces and underscores with hyphens
    .replace(/^-+|-+$/g, '');   // Remove leading/trailing hyphens
}

module.exports = {
  toSlug
};
