const dayjs = require("dayjs");

/**
 * Transforms a raw product document into a public-safe DTO.
 * @param {Object} product - The raw Mongoose document (toObject() or plain).
 * @param {Object} priceData - The calculated price object.
 * @returns {Object} Public safe product object.
 */
const mapProductToDTO = (product, priceData) => {
  // Logic to determine "New" badge (e.g., created within last 30 days)
  const isNew = dayjs(product.createdAt).isAfter(dayjs().subtract(30, "days"));

  return {
    id: product._id,
    slug: product.slug, // Mandatory, no fallback
    name: product.name,
    type: product.jewellery_type?.name,
    typeSlug: product.jewellery_type?.slug,
    images: product.jewellery_images || [], 
    // Return versions if available, client handles selection
    imageVersions: product.image_versions || [],
    price: {
      mrp: priceData.mrp,
      final: priceData.final,
      discountAmount: priceData.discount,
      hasDiscount: priceData.discount > 0,
      // We do NOT return rate, making charges, or tax breakdown details
    },
    details: {
      material: product.material,
      purity: product.purity,
      weight: `${product.weight}g`, // Format as string with unit
      gender: product.jewellery_gender,
      occasion: product.occasion,
      plating: product.plating,
    },
    description: product.description,
    shortDescription: product.shortDescription,
    features: product.features,
    specifications: product.specifications,
    careWarranty: product.careWarranty,
    isNew: isNew,
    inStock: product.jewellery_quantity > 0,
    // Explicitly exclude: is_hosted, status, createdBy, internal cost fields
  };
};

module.exports = { mapProductToDTO };
