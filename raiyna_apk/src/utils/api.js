import { Platform } from 'react-native';

// API Base URL - configured for Android emulator
const API_BASE_URL = Platform.OS === 'android'
  ? 'http://10.0.2.2:5000/api/v1' // Android emulator maps to host machine's localhost
  : 'http://localhost:5000/api/v1'; // iOS simulator or web

export const getImageUrl = (imagePath) => {
  if (!imagePath) return null;
  
  // If it's already a full URL, return as is
  if (imagePath.startsWith('http')) {
    return imagePath;
  }
  
  // Extract the base URL without /api/v1
  const baseUrl = API_BASE_URL.replace('/api/v1', '');
  
  // Construct the full image URL
  return `${baseUrl}/${imagePath}`;
};

export default API_BASE_URL;
