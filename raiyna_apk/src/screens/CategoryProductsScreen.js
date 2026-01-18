import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  Platform,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import { ArrowLeftIcon } from 'react-native-heroicons/outline';
import { COLORS, FONTS, SPACING, SHADOWS } from '../constants/theme';
import API_BASE_URL, { getImageUrl } from '../utils/api';

const CategoryProductsScreen = ({ route, navigation }) => {
  const { categoryId, categoryName } = route.params;
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, [categoryId]);

  const fetchProducts = async () => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/jewellery?filter[jewellery_type]=${categoryId}&limit=50`
      );
      const data = await res.json();
      
      if (data.success && data.data) {
        setProducts(data.data.products || []);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderProductCard = ({ item }) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => navigation.navigate('ProductDetail', { productId: item._id })}
      activeOpacity={0.9}
    >
      <FastImage
        source={{
          uri: item.jewellery_images?.[0]
            ? getImageUrl(item.jewellery_images[0])
            : 'https://placehold.co/400x400/png?text=No+Image',
        }}
        style={styles.productImage}
        resizeMode={FastImage.resizeMode.cover}
      />
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={2}>
          {item.name}
        </Text>
        <Text style={styles.productPrice}>₹ {item.price?.final?.toLocaleString()}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.ivory} barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeftIcon size={24} color={COLORS.secondary} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>{categoryName}</Text>
          <Text style={styles.headerSubtitle}>{products.length} Products</Text>
        </View>
        <View style={styles.headerSpacer} />
      </View>

      {products.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No products found in this category</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          renderItem={renderProductCard}
          keyExtractor={(item) => item._id}
          numColumns={2}
          contentContainerStyle={styles.gridContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.ivory,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.ivory,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 50,
    paddingBottom: 15,
    paddingHorizontal: SPACING.m,
    backgroundColor: COLORS.ivory,
  },
  backButton: {
    padding: 5,
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
  },
  headerSpacer: {
    width: 34,
  },
  headerTitle: {
    ...FONTS.h3,
    color: COLORS.secondary,
  },
  headerSubtitle: {
    ...FONTS.caption,
    color: COLORS.textLight,
    marginTop: 2,
  },
  gridContainer: {
    padding: SPACING.m,
    paddingBottom: 100,
  },
  productCard: {
    flex: 1,
    margin: 6,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
    ...SHADOWS.light,
  },
  productImage: {
    width: '100%',
    aspectRatio: 1,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    backgroundColor: '#EEE',
  },
  productInfo: {
    padding: 12,
  },
  productName: {
    ...FONTS.body3,
    fontSize: 13,
    color: COLORS.secondary,
    marginBottom: 6,
    lineHeight: 18,
  },
  productPrice: {
    ...FONTS.body3,
    fontSize: 15,
    color: COLORS.primary,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    ...FONTS.body1,
    color: COLORS.textLight,
    textAlign: 'center',
  },
});

export default CategoryProductsScreen;
