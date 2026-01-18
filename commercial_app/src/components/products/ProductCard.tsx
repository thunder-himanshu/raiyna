import React from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingBag } from "lucide-react";
import { JewelleryProduct } from "../../types/product.types";

interface ProductCardProps {
  product: JewelleryProduct;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  // Backend returns: { images: string[], imageVersions: object[] }
  const { name, images, imageVersions, price, slug, _id, details, typeSlug } = product;

  // Helper to get full image URL (same as admin panel)
  const getImageUrl = (imagePath: string | undefined) => {
    if (!imagePath) return "https://via.placeholder.com/300?text=No+Image";
    if (imagePath.startsWith('http')) return imagePath; // Already full URL
    
    // Prepend backend URL
    const baseUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
    return `${baseUrl}${imagePath}`;
  };

  console.log("test",getImageUrl(images[0]));
  // Match admin panel logic: prefer imageVersions, fallback to images array
  const imagesToShow = imageVersions?.length > 0
    ? imageVersions
    : images?.map((img) => ({
        thumbnail: img,
        compressed: img,
      })) || [];

  // Get first image for main display
  const mainImagePath = imagesToShow[0]?.compressed || imagesToShow[0]?.thumbnail || images?.[0];
  const mainImage = getImageUrl(mainImagePath);

  // Get second image for hover effect
  const hoverImagePath = imagesToShow[1]?.compressed || imagesToShow[1]?.thumbnail || images?.[1];
  const hoverImage = getImageUrl(hoverImagePath) || mainImage;

  const formattedPrice = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price?.final || 0);

  const formattedMrp = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price?.mrp || 0);

  return (
    <div className="group relative bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-gray-100">
      {/* Image Container */}
      <div className="relative aspect-[4/5] overflow-hidden bg-gray-50">
        <Link to={`/shop/${details?.gender || 'all'}/${typeSlug || 'all'}/${slug || _id}`}>
          <img
            src={mainImage}
            alt={name}
            className="w-full h-full object-cover object-center transition-opacity duration-300 group-hover:opacity-0"
            loading="lazy"
          />
          <img
            src={hoverImage}
            alt={name}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            loading="lazy"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {product.type && (
            <span className="px-2 py-1 text-xs font-medium bg-white/90 backdrop-blur-sm rounded-full text-gray-700">
              {product.type}
            </span>
          )}
          {price?.hasDiscount && price.discountAmount > 0 && (
            <span className="px-2 py-1 text-xs font-bold bg-rose-500 text-white rounded-full">
              -₹{price.discountAmount}
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 translate-x-10 group-hover:translate-x-0 transition-transform duration-300">
          <button
            className="p-2 bg-white rounded-full shadow-md hover:bg-rose-50 hover:text-rose-500 transition-colors"
            title="Add to Wishlist"
          >
            <Heart size={18} />
          </button>
        </div>
        
        {/* Quick Add Button */}
         <button className="absolute bottom-4 right-4 translate-y-12 group-hover:translate-y-0 transition-transform duration-300 p-3 bg-gray-900 text-white rounded-full shadow-lg hover:bg-gray-800">
            <ShoppingBag size={20} />
          </button>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="text-sm font-medium text-gray-900 line-clamp-2 min-h-[2.5em]">
          <Link to={`/shop/${details?.gender || 'all'}/${typeSlug || 'all'}/${slug || _id}`} className="hover:text-gray-600 transition-colors">
            {name}
          </Link>
        </h3>
        
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-lg font-bold text-gray-900">
            {formattedPrice}
          </span>
          {price?.mrp && price.mrp > price.final && (
            <span className="text-sm text-gray-400 line-through">
              {formattedMrp}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
