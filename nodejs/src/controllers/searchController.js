// src/controllers/searchController.js
const Jewellery = require('../models/Jewellery.model');
const JewelleryType = require('../models/JewelleryType.model');
const { toSlug } = require('../utils/slugUtils');

/**
 * Get type-ahead search suggestions
 * GET /api/v1/search?q=<query>
 */
exports.getSearchSuggestions = async (req, res) => {
  try {
    const { q } = req.query;

    // Validation
    if (!q || q.trim().length < 2) {
      return res.status(400).json({
        error: 'Query must be at least 2 characters',
      });
    }

    const query = q.trim();
    const searchRegex = new RegExp(query, 'i'); // Case-insensitive

    // Fetch data in parallel
    const [categories, products] = await Promise.all([
      getMatchingCategories(searchRegex),
      getTopProducts(searchRegex, 5),
    ]);

    // Get occasions and collections
    const occasions = getMatchingOccasions(query);
    const collections = getMatchingCollections(query);

    // Format response
    const results = {
      popular: getPopularSearches(query),
      categories: categories.map(formatCategory),
      products: await Promise.all(products.map(product => formatProduct(product))),
      occasions: occasions.map(formatOccasion),
      collections: collections.map(formatCollection),
    };

    res.json({ results });

  } catch (error) {
    console.error('Search suggestions error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message,
    });
  }
};

/**
 * Get full search results
 * GET /api/v1/search/results?q=<query>&sort=<sortBy>
 */
exports.getSearchResults = async (req, res) => {
  try {
    const { q, sort = 'relevance' } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({
        error: 'Query must be at least 2 characters',
      });
    }

    const query = q.trim();
    const searchRegex = new RegExp(query, 'i');

    // Get products with sorting
    const products = await getFullSearchResults(searchRegex, sort);

    // Get filter options
    const [categories, occasions] = await Promise.all([
      getCategoryFilters(searchRegex),
      getOccasionFilters(searchRegex),
    ]);

    res.json({
      products: await Promise.all(products.map(product => formatProductForResults(product))),
      categories,
      occasions,
      totalResults: products.length,
      query: q.trim(),
    });

  } catch (error) {
    console.error('Search results error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message,
    });
  }
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get popular searches (hardcoded for now)
 */
function getPopularSearches(query) {
  const popularTerms = [
    'Silver Rings',
    'Gold Plated Jewelry',
    'Office Wear',
    'Couple Bands',
    'God Idols',
  ];

  return popularTerms
    .filter(term => term.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 3)
    .map(term => ({
      id: `popular-${toSlug(term)}`,
      type: 'popular',
      name: term,
      slug: toSlug(term),
      url: `/search?q=${encodeURIComponent(term)}`,
    }));
}

/**
 * Get matching categories
 */
async function getMatchingCategories(searchRegex) {
  const categories = await JewelleryType.find({
    name: searchRegex,
  })
    .select('name slug')
    .limit(5)
    .sort({ name: 1 });

  return categories;
}

/**
 * Get top matching products
 */
async function getTopProducts(searchRegex, limit = 5) {
  const products = await Jewellery.find({
    $or: [
      { name: searchRegex },
      { occasion: searchRegex },
      { sku: searchRegex },
    ],
    status: 'active',
    is_hosted: true,
  })
    .populate('jewellery_type', 'name slug')
    .select('name slug jewellery_images image_versions weight making_charges_percentage discount_percentage plating_fees additional_charges gst_percentage jewellery_gender jewellery_type')
    .limit(limit)
    .sort({ createdAt: -1 });

  return products;
}

/**
 * Get matching occasions
 */
function getMatchingOccasions(query) {
  const allOccasions = [
    'Office Wear',
    'Daily Wear',
    'Party Wear',
    'Bridal Silver',
    'Festival Collection',
    'Corporate Gifts',
  ];

  return allOccasions
    .filter(occ => occ.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 5)
    .map(name => ({
      name,
      slug: toSlug(name),
    }));
}

/**
 * Get matching special collections
 */
function getMatchingCollections(query) {
  const allCollections = [
    'Indian God Idols',
    'Zodiac Jewelry',
    'Sterling Silver Coins',
    'Couple Bands',
    'Personalized Engravings',
  ];

  return allCollections
    .filter(col => col.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 5)
    .map(name => ({
      name,
      slug: toSlug(name),
    }));
}

/**
 * Get full search results with sorting
 */
async function getFullSearchResults(searchRegex, sortBy) {
  let sortOption = { createdAt: -1 }; // default

  switch (sortBy) {
    case 'price_low':
      sortOption = { weight: 1 }; // Use weight as proxy for price
      break;
    case 'price_high':
      sortOption = { weight: -1 };
      break;
    case 'newest':
      sortOption = { createdAt: -1 };
      break;
    case 'popular':
      sortOption = { averageRating: -1, ratingsCount: -1 };
      break;
    case 'relevance':
    default:
      // For relevance, we'll sort by exact name match first
      sortOption = { createdAt: -1 };
      break;
  }

  const products = await Jewellery.find({
    $or: [
      { name: searchRegex },
      { occasion: searchRegex },
      { sku: searchRegex },
      { description: searchRegex },
    ],
    status: 'active',
    is_hosted: true,
  })
    .populate('jewellery_type', 'name slug')
    .sort(sortOption)
    .limit(50);

  return products;
}

/**
 * Get category filters with counts
 */
async function getCategoryFilters(searchRegex) {
  const results = await Jewellery.aggregate([
    {
      $match: {
        $or: [
          { name: searchRegex },
          { occasion: searchRegex },
          { sku: searchRegex },
        ],
        status: 'active',
        is_hosted: true,
      },
    },
    {
      $group: {
        _id: '$jewellery_type',
        count: { $sum: 1 },
      },
    },
    {
      $sort: { count: -1 },
    },
  ]);

  // Populate category names
  const categories = await Promise.all(
    results.map(async (result) => {
      const type = await JewelleryType.findById(result._id).select('name slug');
      if (!type) return null;
      return {
        name: type.name,
        slug: type.slug,
        count: result.count,
      };
    })
  );

  return categories.filter(c => c !== null);
}

/**
 * Get occasion filters with counts
 */
async function getOccasionFilters(searchRegex) {
  const results = await Jewellery.aggregate([
    {
      $match: {
        $or: [
          { name: searchRegex },
          { occasion: searchRegex },
          { sku: searchRegex },
        ],
        status: 'active',
        is_hosted: true,
        occasion: { $ne: null },
      },
    },
    {
      $group: {
        _id: '$occasion',
        count: { $sum: 1 },
      },
    },
    {
      $sort: { count: -1 },
    },
  ]);

  return results.map(result => ({
    name: result._id,
    slug: toSlug(result._id),
    count: result.count,
  }));
}

// ============================================================================
// FORMATTERS
// ============================================================================

function formatCategory(category) {
  return {
    id: `cat-${category._id}`,
    type: 'category',
    name: category.name,
    slug: category.slug,
    url: `/shop/all/${category.slug}`,
  };
}

async function formatProduct(product) {
  const { mrp, final } = calculatePrice(product);
  
  // Get thumbnail - use relative path (frontend will prepend base URL)
  let thumbnail = '';
  if (product.image_versions && product.image_versions.length > 0) {
    thumbnail = product.image_versions[0].thumbnail || product.image_versions[0].compressed || product.image_versions[0].original;
  } else if (product.jewellery_images && product.jewellery_images.length > 0) {
    thumbnail = product.jewellery_images[0];
  }

  const type = product.jewellery_type;
  
  return {
    id: `prod-${product._id}`,
    type: 'product',
    name: product.name,
    slug: product.slug,
    thumbnail, // Return relative path - frontend handles base URL
    price: {
      mrp,
      final,
    },
    category: type ? type.name : '',
    url: `/shop/${product.jewellery_gender || 'all'}/${type ? type.slug : 'all'}/${product.slug}`,
  };
}

function formatOccasion(occasion) {
  return {
    id: `occ-${occasion.slug}`,
    type: 'occasion',
    name: occasion.name,
    slug: occasion.slug,
    url: `/shop/all/${occasion.slug}`,
  };
}

function formatCollection(collection) {
  return {
    id: `col-${collection.slug}`,
    type: 'collection',
    name: collection.name,
    slug: collection.slug,
    url: `/shop/all/${collection.slug}`,
  };
}

async function formatProductForResults(product) {
  const { mrp, final, discount } = calculatePrice(product);

  // Get images
  let images = [];
  if (product.image_versions && product.image_versions.length > 0) {
    images = product.image_versions.map(v => v.compressed || v.original);
  } else if (product.jewellery_images && product.jewellery_images.length > 0) {
    images = product.jewellery_images;
  }

  const type = product.jewellery_type;

  return {
    id: product._id.toString(),
    _id: product._id.toString(),
    name: product.name,
    slug: product.slug,
    type: type ? type.name : '',
    typeSlug: type ? type.slug : '',
    images,
    price: {
      mrp,
      final,
      discountAmount: discount,
      hasDiscount: discount > 0,
    },
    details: {
      material: product.material || '',
      purity: product.purity || '',
      weight: product.weight ? `${product.weight}g` : '',
      gender: product.jewellery_gender || 'unisex',
      occasion: product.occasion || '',
      plating: product.plating || 'none',
    },
    description: product.description,
    shortDescription: product.shortDescription,
    isNew: product.createdAt > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
    inStock: true,
  };
}

function calculatePrice(product) {
  // Get current silver rate (you might want to fetch this from DailyRate model)
  const silverRatePerGram = 100; // Placeholder - should be dynamic

  const basePrice = product.weight * silverRatePerGram;
  const makingCharges = (basePrice * (product.making_charges_percentage || 12)) / 100;
  const platingFees = product.plating_fees || 0;
  const additionalCharges = product.additional_charges || 0;
  const subtotal = basePrice + makingCharges + platingFees + additionalCharges;
  
  const discount = (subtotal * (product.discount_percentage || 0)) / 100;
  const afterDiscount = subtotal - discount;
  const gst = (afterDiscount * (product.gst_percentage || 3)) / 100;
  const final = afterDiscount + gst;

  const mrp = subtotal + (subtotal * (product.gst_percentage || 3)) / 100;

  return { 
    mrp: Math.round(mrp), 
    final: Math.round(final), 
    discount: Math.round(discount) 
  };
}
