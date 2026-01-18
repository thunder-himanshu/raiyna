// src/api/productApi.js
import axios from "axios";

const API_BASE = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

const productApi = {
  // Get all products with filters
  getAllProducts: async (params = {}) => {
    const response = await axios.get(`${API_BASE}/customer/products`, {
      params,
    });
    return response.data;
  },

  // Get single product by ID
  getProductById: async (id) => {
    const response = await axios.get(`${API_BASE}/customer/products/${id}`);
    return response.data;
  },

  // Get product by slug (for SEO URLs)
  getProductBySlug: async (slug) => {
    const response = await axios.get(
      `${API_BASE}/customer/products/slug/${slug}`
    );
    return response.data;
  },

  // Get filter options
  getFilterOptions: async () => {
    const response = await axios.get(
      `${API_BASE}/customer/products/filters/options`
    );
    return response.data;
  },

  // Get related products
  getRelatedProducts: async (id) => {
    const response = await axios.get(
      `${API_BASE}/customer/products/${id}/related`
    );
    return response.data;
  },
};

export default productApi;
