// src/routes/v1/search.routes.js
const { Router } = require('express');
const searchController = require('../../controllers/searchController');

const router = Router();

/**
 * @route   GET /api/v1/search
 * @desc    Get type-ahead search suggestions
 * @access  Public
 */
router.get('/', searchController.getSearchSuggestions);

/**
 * @route   GET /api/v1/search/results
 * @desc    Get full search results with filters
 * @access  Public
 */
router.get('/results', searchController.getSearchResults);

module.exports = router;
