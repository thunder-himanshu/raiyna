import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  Platform,
  Dimensions,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import LinearGradient from 'react-native-linear-gradient';
import {
  ArrowLeftIcon,
  HeartIcon,
  ShareIcon,
} from 'react-native-heroicons/outline';
import { HeartIcon as HeartSolid } from 'react-native-heroicons/solid';
import { COLORS, FONTS, SPACING, SHADOWS } from '../constants/theme';
import API_BASE_URL, { getImageUrl } from '../utils/api';

const { width } = Dimensions.get('window');

const ProductDetailScreen = ({ route, navigation }) => {
  const { productId } = route.params;
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    fetchProductDetails();
  }, [productId]);

  const fetchProductDetails = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/jewellery/${productId}`);
      const data = await res.json();
      
      if (data.success && data.data) {
        setProduct(data.data);
      }
    } catch (error) {
      console.error('Error fetching product:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite);
    // TODO: API call to add/remove from wishlist
  };

  const handleAddToCart = () => {
    // TODO: Implement add to cart functionality
    alert('Added to cart!');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Product not found</Text>
      </View>
    );
  }

  const images = product.jewellery_images?.length > 0
    ? product.jewellery_images
    : ['placeholder'];

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="transparent" translucent barStyle="light-content" />
      
      {/* Image Gallery */}
      <View style={styles.imageContainer}>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(event) => {
            const index = Math.round(event.nativeEvent.contentOffset.x / width);
            setActiveImageIndex(index);
          }}
        >
          {images.map((image, index) => (
            <FastImage
              key={index}
              source={{
                uri: image === 'placeholder'
                  ? 'https://placehold.co/800x800/png?text=No+Image'
                  : getImageUrl(image),
              }}
              style={styles.productImage}
              resizeMode={FastImage.resizeMode.cover}
            />
          ))}
        </ScrollView>
        
        {/* Image Pagination */}
        {images.length > 1 && (
          <View style={styles.pagination}>
            {images.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.paginationDot,
                  {
                    backgroundColor: index === activeImageIndex ? COLORS.surface : 'rgba(255,255,255,0.4)',
                    width: index === activeImageIndex ? 20 : 8,
                  },
                ]}
              />
            ))}
          </View>
        )}

        {/* Header Actions */}
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.actionButton}>
            <ArrowLeftIcon size={24} color={COLORS.surface} />
          </TouchableOpacity>
          <View style={styles.headerRight}>
            <TouchableOpacity onPress={toggleFavorite} style={styles.actionButton}>
              {isFavorite ? (
                <HeartSolid size={24} color={COLORS.primary} />
              ) : (
                <HeartIcon size={24} color={COLORS.surface} />
              )}
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <ShareIcon size={24} color={COLORS.surface} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Product Info */}
      <ScrollView style={styles.infoContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.infoContent}>
          {/* Name and Price */}
          <Text style={styles.productName}>{product.name}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>₹ {product.price?.final?.toLocaleString()}</Text>
            {product.price?.mrp > product.price?.final && (
              <Text style={styles.mrp}>₹ {product.price?.mrp?.toLocaleString()}</Text>
            )}
          </View>

          {/* Description */}
          {product.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Description</Text>
              <Text style={styles.description}>{product.description}</Text>
            </View>
          )}

          {/* Specifications */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Specifications</Text>
            
            {product.metal_purity && (
              <View style={styles.specRow}>
                <Text style={styles.specLabel}>Metal Purity:</Text>
                <Text style={styles.specValue}>{product.metal_purity}</Text>
              </View>
            )}
            
            {product.total_gross_weight && (
              <View style={styles.specRow}>
                <Text style={styles.specLabel}>Gross Weight:</Text>
                <Text style={styles.specValue}>{product.total_gross_weight}g</Text>
              </View>
            )}
            
            {product.total_net_weight && (
              <View style={styles.specRow}>
                <Text style={styles.specLabel}>Net Weight:</Text>
                <Text style={styles.specValue}>{product.total_net_weight}g</Text>
              </View>
            )}
          </View>

          {/* Spacing for fixed button */}
          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {/* Add to Cart Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.addToCartButton} onPress={handleAddToCart}>
          <Text style={styles.addToCartText}>ADD TO CART</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.ivory,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.ivory,
  },
  errorText: {
    ...FONTS.body1,
    color: COLORS.textLight,
  },
  imageContainer: {
    height: width,
    position: 'relative',
  },
  productImage: {
    width: width,
    height: width,
  },
  pagination: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  paginationDot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  headerActions: {
    position: 'absolute',
    top: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.m,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  headerRight: {
    flexDirection: 'row',
  },
  infoContainer: {
    flex: 1,
  },
  infoContent: {
    padding: SPACING.m,
  },
  productName: {
    ...FONTS.h2,
    color: COLORS.secondary,
    marginBottom: 10,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  price: {
    ...FONTS.h2,
    fontSize: 28,
    color: COLORS.primary,
    marginRight: 10,
  },
  mrp: {
    ...FONTS.body2,
    color: COLORS.textLight,
    textDecorationLine: 'line-through',
  },
  section: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  sectionTitle: {
    ...FONTS.h4,
    color: COLORS.secondary,
    marginBottom: 12,
  },
  description: {
    ...FONTS.body2,
    color: COLORS.text,
    lineHeight: 24,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  specLabel: {
    ...FONTS.body2,
    color: COLORS.textLight,
  },
  specValue: {
    ...FONTS.body3,
    color: COLORS.secondary,
  },
  bottomBar: {
    padding: SPACING.m,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
    ...SHADOWS.medium,
  },
  addToCartButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  addToCartText: {
    ...FONTS.button,
    color: COLORS.secondary,
    fontSize: 16,
  },
});

export default ProductDetailScreen;
