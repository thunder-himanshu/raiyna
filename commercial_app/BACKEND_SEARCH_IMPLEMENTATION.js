// Backend Implementation Guide for RAIYNA Search System
// File: nodejs/src/routes/search.js

const express = require('express');
const router = express.Router();
const db = require('../config/database');

/**
 * ENDPOINT 1: Type-ahead Search Suggestions
 * GET /api/v1/search?q=<query>
 * 
 * Returns grouped suggestions for instant search overlay
 */
router.get('/', async (req, res) => {
  try {
    const { q } = req.query;

    // Validation
    if (!q || q.trim().length < 2) {
      return res.status(400).json({
        error: 'Query must be at least 2 characters',
      });
    }

    const query = q.trim().toLowerCase();
    const searchPattern = `%${query}%`;

    // Parallel queries for better performance
    const [
      popularSearches,
      categories,
      products,
      occasions,
      collections
    ] = await Promise.all([
      getPopularSearches(query),
      getMatchingCategories(searchPattern),
      getTopProducts(searchPattern, 5),
      getMatchingOccasions(searchPattern),
      getMatchingCollections(searchPattern),
    ]);

    // Format response
    const results = {
      popular: popularSearches.map(formatPopularSearch),
      categories: categories.map(formatCategory),
      products: products.map(formatProduct),
      occasions: occasions.map(formatOccasion),
      collections: collections.map(formatCollection),
    };

    res.json({ results });

  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message,
    });
  }
});

/**
 * ENDPOINT 2: Full Search Results
 * GET /api/v1/search/results?q=<query>&sort=<sortBy>
 * 
 * Returns complete search results with filters
 */
router.get('/results', async (req, res) => {
  try {
    const { q, sort = 'relevance' } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({
        error: 'Query must be at least 2 characters',
      });
    }

    const query = q.trim().toLowerCase();
    const searchPattern = `%${query}%`;

    // Get products with sorting
    const products = await getSearchResults(searchPattern, sort);

    // Get filter options
    const [categories, occasions] = await Promise.all([
      getCategoryFilters(searchPattern),
      getOccasionFilters(searchPattern),
    ]);

    res.json({
      products: products.map(formatProductForResults),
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
});

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get popular searches (can be cached)
 */
async function getPopularSearches(query) {
  // Option 1: Hardcoded popular searches
  const popularTerms = [
    'Silver Rings',
    'Gold Plated Jewelry',
    'Office Wear',
    'Couple Bands',
    'God Idols',
  ];

  return popularTerms
    .filter(term => term.toLowerCase().includes(query))
    .slice(0, 3);

  // Option 2: From analytics table (future)
  // const result = await db.query(`
  //   SELECT search_term, COUNT(*) as count
  //   FROM search_analytics
  //   WHERE search_term ILIKE $1
  //   GROUP BY search_term
  //   ORDER BY count DESC
  //   LIMIT 3
  // `, [searchPattern]);
  // return result.rows;
}

/**
 * Get matching categories
 */
async function getMatchingCategories(searchPattern) {
  const result = await db.query(`
    SELECT DISTINCT jt.id, jt.name, jt.slug
    FROM jewellery_types jt
    WHERE LOWER(jt.name) LIKE $1
    ORDER BY jt.name
    LIMIT 5
  `, [searchPattern]);

  return result.rows;
}

/**
 * Get top matching products
 */
async function getTopProducts(searchPattern, limit = 5) {
  const result = await db.query(`
    SELECT 
      jp.id,
      jp.name,
      jp.slug,
      jp.base_price,
      jp.making_charges,
      jp.plating_fees,
      jp.additional_charges,
      jp.discount,
      jt.name as type,
      jt.slug as type_slug,
      jp.jewellery_gender as gender,
      COALESCE(
        (SELECT image_path FROM jewellery_images WHERE jewellery_id = jp.id AND is_primary = true LIMIT 1),
        (SELECT image_path FROM jewellery_images WHERE jewellery_id = jp.id LIMIT 1)
      ) as thumbnail
    FROM jewellery_products jp
    LEFT JOIN jewellery_types jt ON jp.jewellery_type_id = jt.id
    WHERE 
      LOWER(jp.name) LIKE $1
      OR LOWER(jt.name) LIKE $1
      OR LOWER(jp.occasion) LIKE $1
    ORDER BY 
      CASE WHEN LOWER(jp.name) LIKE $1 THEN 1 ELSE 2 END,
      jp.created_at DESC
    LIMIT $2
  `, [searchPattern, limit]);

  return result.rows;
}

/**
 * Get matching occasions
 */
async function getMatchingOccasions(searchPattern) {
  const allOccasions = [
    'Office Wear',
    'Daily Wear',
    'Party Wear',
    'Bridal Silver',
    'Festival Collection',
    'Corporate Gifts',
  ];

  return allOccasions
    .filter(occ => occ.toLowerCase().includes(searchPattern.replace(/%/g, '')))
    .slice(0, 5)
    .map(name => ({
      name,
      slug: name.toLowerCase().replace(/\s+/g, '-'),
    }));
}

/**
 * Get matching special collections
 */
async function getMatchingCollections(searchPattern) {
  const allCollections = [
    'Indian God Idols',
    'Zodiac Jewelry',
    'Sterling Silver Coins',
    'Couple Bands',
    'Personalized Engravings',
  ];

  return allCollections
    .filter(col => col.toLowerCase().includes(searchPattern.replace(/%/g, '')))
    .slice(0, 5)
    .map(name => ({
      name,
      slug: name.toLowerCase().replace(/\s+/g, '-'),
    }));
}

/**
 * Get full search results with sorting
 */
async function getSearchResults(searchPattern, sortBy) {
  let orderByClause = 'jp.created_at DESC'; // default

  switch (sortBy) {
    case 'price_low':
      orderByClause = 'jp.base_price ASC';
      break;
    case 'price_high':
      orderByClause = 'jp.base_price DESC';
      break;
    case 'newest':
      orderByClause = 'jp.created_at DESC';
      break;
    case 'popular':
      // Could use sales count or view count
      orderByClause = 'jp.created_at DESC';
      break;
    case 'relevance':
    default:
      orderByClause = `
        CASE 
          WHEN LOWER(jp.name) LIKE $1 THEN 1
          WHEN LOWER(jt.name) LIKE $1 THEN 2
          ELSE 3
        END,
        jp.created_at DESC
      `;
      break;
  }

  const result = await db.query(`
    SELECT 
      jp.id,
      jp.name,
      jp.slug,
      jp.base_price,
      jp.making_charges,
      jp.plating_fees,
      jp.additional_charges,
      jp.discount,
      jp.material,
      jp.purity,
      jp.weight,
      jp.jewellery_gender,
      jp.occasion,
      jp.plating,
      jp.description,
      jp.short_description,
      jp.is_new,
      jt.id as type_id,
      jt.name as type,
      jt.slug as type_slug,
      ARRAY(
        SELECT image_path 
        FROM jewellery_images 
        WHERE jewellery_id = jp.id 
        ORDER BY is_primary DESC, id ASC
      ) as images
    FROM jewellery_products jp
    LEFT JOIN jewellery_types jt ON jp.jewellery_type_id = jt.id
    WHERE 
      LOWER(jp.name) LIKE $1
      OR LOWER(jt.name) LIKE $1
      OR LOWER(jp.occasion) LIKE $1
      OR LOWER(jp.sku) LIKE $1
    ORDER BY ${orderByClause}
    LIMIT 50
  `, [searchPattern]);

  return result.rows;
}

/**
 * Get category filters with counts
 */
async function getCategoryFilters(searchPattern) {
  const result = await db.query(`
    SELECT 
      jt.name,
      jt.slug,
      COUNT(jp.id) as count
    FROM jewellery_types jt
    JOIN jewellery_products jp ON jp.jewellery_type_id = jt.id
    WHERE 
      LOWER(jp.name) LIKE $1
      OR LOWER(jt.name) LIKE $1
      OR LOWER(jp.occasion) LIKE $1
    GROUP BY jt.id, jt.name, jt.slug
    ORDER BY count DESC, jt.name
  `, [searchPattern]);

  return result.rows;
}

/**
 * Get occasion filters with counts
 */
async function getOccasionFilters(searchPattern) {
  const result = await db.query(`
    SELECT 
      jp.occasion as name,
      COUNT(*) as count
    FROM jewellery_products jp
    LEFT JOIN jewellery_types jt ON jp.jewellery_type_id = jt.id
    WHERE 
      jp.occasion IS NOT NULL
      AND (
        LOWER(jp.name) LIKE $1
        OR LOWER(jt.name) LIKE $1
        OR LOWER(jp.occasion) LIKE $1
      )
    GROUP BY jp.occasion
    ORDER BY count DESC
  `, [searchPattern]);

  return result.rows.map(row => ({
    name: row.name,
    slug: row.name.toLowerCase().replace(/\s+/g, '-'),
    count: parseInt(row.count),
  }));
}

// ============================================================================
// FORMATTERS
// ============================================================================

function formatPopularSearch(term) {
  return {
    id: `popular-${term.toLowerCase().replace(/\s+/g, '-')}`,
    type: 'popular',
    name: term,
    slug: term.toLowerCase().replace(/\s+/g, '-'),
    url: `/search?q=${encodeURIComponent(term)}`,
  };
}

function formatCategory(category) {
  return {
    id: `cat-${category.id}`,
    type: 'category',
    name: category.name,
    slug: category.slug,
    url: `/shop/all/${category.slug}`,
  };
}

function formatProduct(product) {
  const { mrp, final } = calculatePrice(product);
  
  return {
    id: `prod-${product.id}`,
    type: 'product',
    name: product.name,
    slug: product.slug,
    thumbnail: product.thumbnail || '/assets/placeholder.jpg',
    price: {
      mrp,
      final,
    },
    category: product.type,
    url: `/shop/${product.gender || 'all'}/${product.type_slug}/${product.slug}`,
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

function formatProductForResults(product) {
  const { mrp, final, discount } = calculatePrice(product);

  return {
    id: product.id,
    _id: product.id.toString(),
    name: product.name,
    slug: product.slug,
    type: product.type,
    typeSlug: product.type_slug,
    images: product.images || [],
    price: {
      mrp,
      final,
      discountAmount: discount,
      hasDiscount: discount > 0,
    },
    details: {
      material: product.material,
      purity: product.purity,
      weight: `${product.weight}g`,
      gender: product.jewellery_gender,
      occasion: product.occasion,
      plating: product.plating,
    },
    description: product.description,
    shortDescription: product.short_description,
    isNew: product.is_new,
    inStock: true, // TODO: Implement stock tracking
  };
}

function calculatePrice(product) {
  const basePrice = parseFloat(product.base_price) || 0;
  const makingCharges = parseFloat(product.making_charges) || 0;
  const platingFees = parseFloat(product.plating_fees) || 0;
  const additionalCharges = parseFloat(product.additional_charges) || 0;
  const discount = parseFloat(product.discount) || 0;

  const mrp = basePrice + makingCharges + platingFees + additionalCharges;
  const final = mrp - discount;

  return { mrp, final, discount };
}

// ============================================================================
// PERFORMANCE OPTIMIZATIONS
// ============================================================================

/**
 * Add caching for popular searches (Redis example)
 */
// const redis = require('redis');
// const redisClient = redis.createClient();

// async function getCachedPopularSearches(query) {
//   const cacheKey = `search:popular:${query}`;
//   const cached = await redisClient.get(cacheKey);
  
//   if (cached) {
//     return JSON.parse(cached);
//   }

//   const results = await getPopularSearches(query);
//   await redisClient.setex(cacheKey, 3600, JSON.stringify(results)); // 1 hour
  
//   return results;
// }

/**
 * Add rate limiting (express-rate-limit)
 */
// const rateLimit = require('express-rate-limit');

// const searchLimiter = rateLimit({
//   windowMs: 1 * 60 * 1000, // 1 minute
//   max: 60, // 60 requests per minute
//   message: 'Too many search requests, please try again later.',
// });

// router.use(searchLimiter);

module.exports = router;

// ============================================================================
// USAGE IN MAIN APP
// ============================================================================

// In nodejs/src/app.js or nodejs/src/server.js:
// const searchRoutes = require('./routes/search');
// app.use('/api/v1/search', searchRoutes);
