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
import LinearGradient from 'react-native-linear-gradient';
import { COLORS, FONTS, SPACING, SHADOWS } from '../constants/theme';
import API_BASE_URL from '../utils/api';

const CollectionsScreen = ({ navigation }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Placeholder images for categories
  const CATEGORY_IMAGES = {
    'Rings': 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=2070&auto=format&fit=crop',
    'Necklaces': 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=1887&auto=format&fit=crop',
    'Earrings': 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=1887&auto=format&fit=crop',
    'Bracelets': 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=2070&auto=format&fit=crop',
    'Pendants': 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=2070&auto=format&fit=crop',
    'Anklets': 'https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?q=80&w=1887&auto=format&fit=crop',
    'Mangalsutra': 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=2070&auto=format&fit=crop',
    'Nose Pins': 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=1887&auto=format&fit=crop',
    'default': 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=1887&auto=format&fit=crop'
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      console.log('Fetching categories from:', `${API_BASE_URL}/jewellery-type`);
      const res = await fetch(`${API_BASE_URL}/jewellery-type`);
      const data = await res.json();
      
      console.log('Categories response:', data);
      
      if (data.success && data.data) {
        console.log('Categories count:', data.data.length);
        setCategories(data.data);
      } else {
        console.log('No categories found or unsuccessful response');
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderCategoryCard = ({ item }) => {
    const imageUrl = CATEGORY_IMAGES[item.name] || CATEGORY_IMAGES.default;
    
    return (
      <TouchableOpacity
        style={styles.categoryCard}
        onPress={() => navigation.navigate('CategoryProducts', { 
          categoryId: item._id, 
          categoryName: item.name 
        })}
        activeOpacity={0.9}
      >
        <FastImage
          source={{ uri: imageUrl }}
          style={StyleSheet.absoluteFill}
          resizeMode={FastImage.resizeMode.cover}
        />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.7)']}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.categoryContent}>
          <Text style={styles.categoryName}>{item.name}</Text>
          {item.description && (
            <Text style={styles.categoryDesc} numberOfLines={2}>
              {item.description}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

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
        <Text style={styles.headerTitle}>COLLECTIONS</Text>
        <Text style={styles.headerSubtitle}>Explore Our Jewelry Categories</Text>
      </View>

      {/* Categories Grid */}
      {categories.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No categories available</Text>
          <Text style={styles.emptySubtext}>Please check your connection and try again</Text>
        </View>
      ) : (
        <FlatList
          data={categories}
          renderItem={renderCategoryCard}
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
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 20 : 60,
    paddingBottom: 20,
    paddingHorizontal: SPACING.m,
    backgroundColor: COLORS.ivory,
  },
  headerTitle: {
    ...FONTS.h1,
    color: COLORS.secondary,
    marginBottom: 5,
  },
  headerSubtitle: {
    ...FONTS.body2,
    color: COLORS.textLight,
  },
  gridContainer: {
    padding: SPACING.m,
    paddingBottom: 100,
  },
  categoryCard: {
    flex: 1,
    height: 200,
    margin: 6,
    borderRadius: 12,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    ...SHADOWS.medium,
  },
  categoryContent: {
    padding: 15,
  },
  categoryName: {
    ...FONTS.h3,
    color: COLORS.surface,
    marginBottom: 5,
  },
  categoryDesc: {
    ...FONTS.caption,
    color: 'rgba(255,255,255,0.8)',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    ...FONTS.h3,
    color: COLORS.secondary,
    marginBottom: 10,
  },
  emptySubtext: {
    ...FONTS.body2,
    color: COLORS.textLight,
    textAlign: 'center',
  },
});

export default CollectionsScreen;
