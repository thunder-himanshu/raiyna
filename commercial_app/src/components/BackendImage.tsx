import React from 'react';

interface BackendImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallback?: string;
  onClick?: () => void;
  onError?: (e: React.SyntheticEvent<HTMLImageElement>) => void;
}

/**
 * Centralized component for rendering images from the backend
 * Automatically resolves relative paths to absolute URLs
 * Handles fallbacks and error states
 */
export const BackendImage: React.FC<BackendImageProps> = ({
  src,
  alt,
  className = '',
  fallback = 'https://via.placeholder.com/400x500?text=No+Image',
  onClick,
  onError,
}) => {
  const getImageUrl = (imagePath?: string | null): string => {
    if (!imagePath) return fallback;
    if (imagePath.startsWith('http')) return imagePath;
    
    const baseUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
    return `${baseUrl}${imagePath}`;
  };

  const handleError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    // Set fallback image on error
    (e.target as HTMLImageElement).src = fallback;
    
    // Call custom error handler if provided
    if (onError) {
      onError(e);
    }
  };

  return (
    <img
      src={getImageUrl(src)}
      alt={alt}
      className={className}
      onClick={onClick}
      onError={handleError}
      loading="lazy"
    />
  );
};
