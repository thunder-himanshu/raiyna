import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Platform,
} from 'react-native';
import {
  UserIcon,
  ShoppingBagIcon,
  HeartIcon,
  MapPinIcon,
  BellIcon,
  CogIcon,
  ArrowRightIcon,
  ArrowRightOnRectangleIcon,
} from 'react-native-heroicons/outline';
import { COLORS, FONTS, SPACING, SHADOWS } from '../constants/theme';

const AccountScreen = ({ navigation }) => {
  // Mock user data - replace with actual auth state later
  const isLoggedIn = false;
  const user = {
    name: 'Guest User',
    email: 'guest@example.com',
  };

  const menuItems = [
    {
      icon: UserIcon,
      label: 'My Profile',
      description: 'View and edit your profile',
      onPress: () => {},
    },
    {
      icon: ShoppingBagIcon,
      label: 'My Orders',
      description: 'Track and manage your orders',
      onPress: () => {},
    },
    {
      icon: HeartIcon,
      label: 'Wishlist',
      description: 'Your saved items',
      onPress: () => {},
    },
    {
      icon: MapPinIcon,
      label: 'Addresses',
      description: 'Manage delivery addresses',
      onPress: () => {},
    },
    {
      icon: BellIcon,
      label: 'Notifications',
      description: 'Manage your notifications',
      onPress: () => {},
    },
    {
      icon: CogIcon,
      label: 'Settings',
      description: 'App preferences and settings',
      onPress: () => {},
    },
  ];

  const LoginPrompt = () => (
    <View style={styles.loginPrompt}>
      <View style={styles.loginIcon}>
        <UserIcon size={40} color={COLORS.primary} />
      </View>
      <Text style={styles.loginTitle}>Sign in to Continue</Text>
      <Text style={styles.loginText}>
        Create an account or sign in to access your orders, wishlist, and personalized recommendations
      </Text>
      <TouchableOpacity style={styles.loginButton}>
        <Text style={styles.loginButtonText}>SIGN IN / REGISTER</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.ivory} barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Account</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {!isLoggedIn ? (
          <LoginPrompt />
        ) : (
          <View style={styles.userCard}>
            <View style={styles.avatar}>
              <UserIcon size={32} color={COLORS.primary} />
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user.name}</Text>
              <Text style={styles.userEmail}>{user.email}</Text>
            </View>
          </View>
        )}

        {/* Menu Items */}
        <View style={styles.menuSection}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.menuItem}
              onPress={item.onPress}
              activeOpacity={0.7}
            >
              <View style={styles.menuIconContainer}>
                <item.icon size={22} color={COLORS.secondary} />
              </View>
              <View style={styles.menuContent}>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Text style={styles.menuDescription}>{item.description}</Text>
              </View>
              <ArrowRightIcon size={18} color={COLORS.textLight} />
            </TouchableOpacity>
          ))}
        </View>

        {/* About Section */}
        <View style={styles.aboutSection}>
          <TouchableOpacity style={styles.aboutItem}>
            <Text style={styles.aboutText}>About Raiyna</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.aboutItem}>
            <Text style={styles.aboutText}>Privacy Policy</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.aboutItem}>
            <Text style={styles.aboutText}>Terms & Conditions</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.aboutItem}>
            <Text style={styles.aboutText}>Contact Us</Text>
          </TouchableOpacity>
        </View>

        {isLoggedIn && (
          <TouchableOpacity style={styles.logoutButton}>
            <ArrowRightOnRectangleIcon size={20} color="#EF4444" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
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
  content: {
    flex: 1,
  },
  loginPrompt: {
    backgroundColor: COLORS.surface,
    margin: SPACING.m,
    padding: 30,
    borderRadius: 12,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  loginIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: `${COLORS.primary}20`,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  loginTitle: {
    ...FONTS.h3,
    color: COLORS.secondary,
    marginBottom: 10,
  },
  loginText: {
    ...FONTS.body2,
    color: COLORS.textLight,
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 22,
  },
  loginButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  loginButtonText: {
    ...FONTS.button,
    color: COLORS.secondary,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    margin: SPACING.m,
    padding: SPACING.m,
    borderRadius: 12,
    ...SHADOWS.light,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: `${COLORS.primary}20`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    ...FONTS.h4,
    color: COLORS.secondary,
    marginBottom: 4,
  },
  userEmail: {
    ...FONTS.body2,
    color: COLORS.textLight,
  },
  menuSection: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.m,
    marginTop: 10,
    borderRadius: 12,
    overflow: 'hidden',
    ...SHADOWS.light,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.m,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: `${COLORS.primary}10`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuContent: {
    flex: 1,
  },
  menuLabel: {
    ...FONTS.body3,
    fontSize: 15,
    color: COLORS.secondary,
    marginBottom: 3,
  },
  menuDescription: {
    ...FONTS.caption,
    color: COLORS.textLight,
  },
  aboutSection: {
    marginHorizontal: SPACING.m,
    marginTop: 25,
  },
  aboutItem: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  aboutText: {
    ...FONTS.body2,
    color: COLORS.secondary,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    margin: SPACING.m,
    marginTop: 30,
    padding: 15,
    borderWidth: 1,
    borderColor: '#EF4444',
    borderRadius: 8,
  },
  logoutText: {
    ...FONTS.body3,
    color: '#EF4444',
    marginLeft: 8,
  },
});

export default AccountScreen;
