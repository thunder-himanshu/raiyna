import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Platform,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import { TrashIcon, MinusIcon, PlusIcon } from 'react-native-heroicons/outline';
import { COLORS, FONTS, SPACING, SHADOWS } from '../constants/theme';
import { getImageUrl } from '../utils/api';

const CartScreen = ({ navigation }) => {
  // Mock cart data - replace with actual state management later
  const [cartItems, setCartItems] = useState([
    {
      id: '1',
      name: 'Elegant Silver Necklace',
      price: 4500,
      image: 'placeholder',
      quantity: 1,
    },
    {
      id: '2',
      name: 'Classic Silver Ring',
      price: 2300,
      image: 'placeholder',
      quantity: 2,
    },
  ]);

  const updateQuantity = (id, delta) => {
    setCartItems((items) =>
      items.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item
      )
    );
  };

  const removeItem = (id) => {
    setCartItems((items) => items.filter((item) => item.id !== id));
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal > 5000 ? 0 : 200;
  const total = subtotal + shipping;

  const EmptyCart = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
      <Text style={styles.emptyText}>Add some beautiful jewelry to get started!</Text>
      <TouchableOpacity
        style={styles.shopButton}
        onPress={() => navigation.navigate('Home')}
      >
        <Text style={styles.shopButtonText}>START SHOPPING</Text>
      </TouchableOpacity>
    </View>
  );

  if (cartItems.length === 0) {
    return (
      <View style={styles.container}>
        <StatusBar backgroundColor={COLORS.ivory} barStyle="dark-content" />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Shopping Cart</Text>
        </View>
        <EmptyCart />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.ivory} barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Shopping Cart</Text>
        <Text style={styles.itemCount}>{cartItems.length} Items</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Cart Items */}
        {cartItems.map((item) => (
          <View key={item.id} style={styles.cartItem}>
            <FastImage
              source={{
                uri: item.image === 'placeholder'
                  ? 'https://placehold.co/200x200/png?text=Product'
                  : getImageUrl(item.image),
              }}
              style={styles.itemImage}
              resizeMode={FastImage.resizeMode.cover}
            />
            
            <View style={styles.itemInfo}>
              <Text style={styles.itemName} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={styles.itemPrice}>₹ {item.price.toLocaleString()}</Text>
              
              <View style={styles.quantityRow}>
                <View style={styles.quantityControl}>
                  <TouchableOpacity
                    onPress={() => updateQuantity(item.id, -1)}
                    style={styles.quantityButton}
                  >
                    <MinusIcon size={16} color={COLORS.secondary} />
                  </TouchableOpacity>
                  <Text style={styles.quantityText}>{item.quantity}</Text>
                  <TouchableOpacity
                    onPress={() => updateQuantity(item.id, 1)}
                    style={styles.quantityButton}
                  >
                    <PlusIcon size={16} color={COLORS.secondary} />
                  </TouchableOpacity>
                </View>
                
                <TouchableOpacity
                  onPress={() => removeItem(item.id)}
                  style={styles.removeButton}
                >
                  <TrashIcon size={18} color="#EF4444" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}

        {/* Price Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Price Summary</Text>
          
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>₹ {subtotal.toLocaleString()}</Text>
          </View>
          
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Shipping</Text>
            <Text style={styles.summaryValue}>
              {shipping === 0 ? 'FREE' : `₹ ${shipping}`}
            </Text>
          </View>
          
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>₹ {total.toLocaleString()}</Text>
          </View>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Checkout Button */}
      <View style={styles.bottomBar}>
        <View style={styles.totalContainer}>
          <Text style={styles.bottomTotalLabel}>Total</Text>
          <Text style={styles.bottomTotalValue}>₹ {total.toLocaleString()}</Text>
        </View>
        <TouchableOpacity style={styles.checkoutButton}>
          <Text style={styles.checkoutButtonText}>PROCEED TO CHECKOUT</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.ivory,
  },
  header: {
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 20 : 60,
    paddingBottom: 15,
    paddingHorizontal: SPACING.m,
    backgroundColor: COLORS.ivory,
  },
  headerTitle: {
    ...FONTS.h2,
    color: COLORS.secondary,
  },
  itemCount: {
    ...FONTS.caption,
    color: COLORS.textLight,
    marginTop: 4,
  },
  content: {
    flex: 1,
  },
  cartItem: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.m,
    marginBottom: 12,
    padding: 12,
    borderRadius: 8,
    ...SHADOWS.light,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 6,
    backgroundColor: '#EEE',
  },
  itemInfo: {
    flex: 1,
    marginLeft: 12,
  },
  itemName: {
    ...FONTS.body3,
    fontSize: 14,
    color: COLORS.secondary,
    marginBottom: 6,
  },
  itemPrice: {
    ...FONTS.h4,
    fontSize: 16,
    color: COLORS.primary,
    marginBottom: 10,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 6,
    overflow: 'hidden',
  },
  quantityButton: {
    padding: 8,
    backgroundColor: '#F9F9F9',
  },
  quantityText: {
    ...FONTS.body3,
    paddingHorizontal: 16,
    color: COLORS.secondary,
  },
  removeButton: {
    padding: 8,
  },
  summaryCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.m,
    marginTop: 20,
    padding: SPACING.m,
    borderRadius: 8,
    ...SHADOWS.light,
  },
  summaryTitle: {
    ...FONTS.h4,
    color: COLORS.secondary,
    marginBottom: 15,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    ...FONTS.body2,
    color: COLORS.textLight,
  },
  summaryValue: {
    ...FONTS.body3,
    color: COLORS.secondary,
  },
  totalRow: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
    marginTop: 5,
    marginBottom: 0,
  },
  totalLabel: {
    ...FONTS.h4,
    color: COLORS.secondary,
  },
  totalValue: {
    ...FONTS.h3,
    color: COLORS.primary,
  },
  bottomBar: {
    backgroundColor: COLORS.surface,
    padding: SPACING.m,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
    ...SHADOWS.medium,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  bottomTotalLabel: {
    ...FONTS.h4,
    color: COLORS.secondary,
  },
  bottomTotalValue: {
    ...FONTS.h2,
    color: COLORS.primary,
  },
  checkoutButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  checkoutButtonText: {
    ...FONTS.button,
    color: COLORS.secondary,
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    ...FONTS.h2,
    color: COLORS.secondary,
    marginBottom: 10,
  },
  emptyText: {
    ...FONTS.body1,
    color: COLORS.textLight,
    textAlign: 'center',
    marginBottom: 30,
  },
  shopButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  shopButtonText: {
    ...FONTS.button,
    color: COLORS.secondary,
  },
});

export default CartScreen;
