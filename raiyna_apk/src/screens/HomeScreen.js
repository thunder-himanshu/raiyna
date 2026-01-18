import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  StyleSheet, 
  TouchableOpacity, 
  Dimensions, 
  FlatList,
  Platform,
  ActivityIndicator,
  Animated,
  StatusBar,
  LayoutAnimation,
  UIManager
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import LinearGradient from 'react-native-linear-gradient';
import { 
  MagnifyingGlassIcon, 
  HeartIcon, 
  ShoppingBagIcon, 
  UserIcon,
  ShieldCheckIcon,
  TruckIcon,
  ArrowPathIcon,
  StarIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  ChevronDownIcon
} from 'react-native-heroicons/outline';

import { COLORS, FONTS, SPACING, SHADOWS } from '../constants/theme';
import API_BASE_URL, { getImageUrl } from '../utils/api';

const { width } = Dimensions.get('window');

const HomeScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const scrollY = useRef(new Animated.Value(0)).current;

  // Header Opacity Animation
  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });
  
  const headerBackground = scrollY.interpolate({
      inputRange: [0, 100],
      outputRange: ['rgba(255, 255, 240, 0)', 'rgba(255, 255, 240, 1)'],
      extrapolate: 'clamp',
  });



  const fetchData = async () => {
    try {
      const productsRes = await fetch(`${API_BASE_URL}/jewellery?limit=10&sort_by=createdAt&sort_order=desc`);
      const productsData = await productsRes.json();
      
      const categoriesRes = await fetch(`${API_BASE_URL}/jewellery-type`);
      const categoriesData = await categoriesRes.json();

      if (productsData.success) {
        setProducts(productsData.data.products);
      }
      setCategories(categoriesData.success ? categoriesData.data : []);

    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const SPECIAL_COLLECTIONS = [
    { title: 'Indian God Idols', image: 'https://images.unsplash.com/photo-1626125345510-4603468eedfb?q=80&w=2070&auto=format&fit=crop' },
    { title: 'Zodiac Jewelry', image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=1887&auto=format&fit=crop' },
    { title: 'Sterling Silver Coins', image: 'https://images.unsplash.com/photo-1620288627223-537a242c73d6?q=80&w=2001&auto=format&fit=crop' },
    { title: 'Couple Bands', image: 'https://images.unsplash.com/photo-1626202378961-68939c094252?q=80&w=2070&auto=format&fit=crop' },
  ];

  const HERO_SLIDES = [
    {
       image: 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=1887&auto=format&fit=crop',
       label: 'THE ROYAL HERITAGE COLLECTION',
       title: 'Timeless 925 Silver.\nCrafted to Shine.',
       subtitle: 'Hallmarked precision meets ethical sourcing.'
    },
    {
       image: 'https://images.unsplash.com/photo-1543294001-f7cd5d7fb516?q=80&w=2070&auto=format&fit=crop',
       label: 'BRIDAL COLLECTION 2024',
       title: 'For Your Special Day.\nElegance Redefined.',
       subtitle: 'Handcrafted masterpieces for the modern bride.'
    },
    {
       image: 'https://images.unsplash.com/photo-1626202378961-68939c094252?q=80&w=2070&auto=format&fit=crop',
       label: 'MODERN MINIMALISM',
       title: 'Everyday Luxury.\nSimple & Sophisticated.',
       subtitle: 'Perfect for office and daily styling.'
    }
  ];

  const [activeIndex, setActiveIndex] = useState(0);

  const renderHeader = () => (
    <Animated.View style={[styles.header, { backgroundColor: headerBackground }]}>
      <View style={styles.headerLeft}>
        <Text style={styles.logoText}>RAIYNA</Text>
      </View>
      <View style={styles.headerRight}>
        <TouchableOpacity style={styles.iconButton}>
           <MagnifyingGlassIcon size={24} color={COLORS.secondary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton}>
           <HeartIcon size={24} color={COLORS.secondary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton}>
           <UserIcon size={24} color={COLORS.secondary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton}>
           <ShoppingBagIcon size={24} color={COLORS.secondary} />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );

  const renderHeroItem = ({ item }) => (
    <View style={styles.heroContainer}>
       <FastImage
          source={{ uri: item.image }}
          style={StyleSheet.absoluteFill}
          resizeMode={FastImage.resizeMode.cover}
       />
       <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.3)', 'rgba(0,0,0,0.8)']}
          style={StyleSheet.absoluteFill}
       />
       <View style={styles.heroContent}>
          <Text style={styles.heroLabel}>{item.label}</Text>
          <Text style={styles.heroTitle}>{item.title}</Text>
          <Text style={styles.heroSubtitle}>{item.subtitle}</Text>
          
          <View style={styles.heroButtons}>
            <TouchableOpacity style={[styles.heroButton, styles.heroButtonPrimary]}>
              <Text style={styles.heroButtonTextPrimary}>SHOP WOMEN</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.heroButton, styles.heroButtonOutline]}>
              <Text style={styles.heroButtonTextOutline}>SHOP MEN</Text>
            </TouchableOpacity>
          </View>
       </View>
    </View>
  );

  useEffect(() => {
    fetchData();
    if (Platform.OS === 'android') {
      if (UIManager.setLayoutAnimationEnabledExperimental) {
        UIManager.setLayoutAnimationEnabledExperimental(true);
      }
    }
  }, []);

  // ... fetchData ...

  const renderHero = () => (
    <View style={{ height: Dimensions.get('window').height * 0.75 }}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) => {
          const index = Math.round(event.nativeEvent.contentOffset.x / width);
          setActiveIndex(index);
        }}
        scrollEventThrottle={16}
      >
        {HERO_SLIDES.map((item, index) => (
           <View key={index} style={{ width: width, height: '100%' }}>
              <FastImage
                  source={{ uri: item.image }}
                  style={StyleSheet.absoluteFill}
                  resizeMode={FastImage.resizeMode.cover}
              />
              <LinearGradient
                  colors={['transparent', 'rgba(0,0,0,0.3)', 'rgba(0,0,0,0.8)']}
                  style={StyleSheet.absoluteFill}
              />
              <View style={styles.heroContent}>
                  <Text style={styles.heroLabel}>{item.label}</Text>
                  <Text style={styles.heroTitle}>{item.title}</Text>
                  <Text style={styles.heroSubtitle}>{item.subtitle}</Text>
                  
                  <View style={styles.heroButtons}>
                    <TouchableOpacity style={[styles.heroButton, styles.heroButtonPrimary]}>
                      <Text style={styles.heroButtonTextPrimary}>SHOP WOMEN</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.heroButton, styles.heroButtonOutline]}>
                      <Text style={styles.heroButtonTextOutline}>SHOP MEN</Text>
                    </TouchableOpacity>
                  </View>
              </View>
           </View>
        ))}
      </ScrollView>
      {/* Pagination Dots */}
      <View style={styles.paginationContainer}>
        {HERO_SLIDES.map((_, index) => (
          <View
            key={index}
            style={[
              styles.paginationDot,
              { backgroundColor: index === activeIndex ? COLORS.primary : 'rgba(255,255,255,0.4)', width: index === activeIndex ? 20 : 8 }
            ]}
          />
        ))}
      </View>
    </View>
  );

  // ... toggleSection ...


  const renderCategoryChips = () => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipContainer} contentContainerStyle={styles.chipContent}>
      {['Women', 'Men', 'Unisex', 'Kids', 'Gift Store'].map((cat, index) => (
        <TouchableOpacity key={index} style={styles.chip}>
          <Text style={styles.chipText}>{cat}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderFeaturedEditorial = () => (
     <View style={styles.editorialContainer}>
        <View style={styles.editorialCard}>
           <FastImage 
              source={{ uri: 'https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?q=80&w=1990&auto=format&fit=crop' }}
              style={StyleSheet.absoluteFill} 
           />
           <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.6)']}
              style={StyleSheet.absoluteFill}
           />
           <View style={styles.editorialContentOverlay}>
              <Text style={styles.editorialTitleOverlay}>Sophistication from 9 to 5</Text>
              <Text style={styles.editorialDescOverlay}>Minimalist silver for office wear.</Text>
              <TouchableOpacity style={styles.editorialButtonOverlay}>
                 <Text style={styles.editorialButtonTextOverlay}>Explore Office Wear</Text>
              </TouchableOpacity>
           </View>
        </View>
     </View>
  );

  const renderTempleBanner = () => (
    <View style={styles.templeContainer}>
       <FastImage 
          source={{ uri: 'https://images.unsplash.com/photo-1626125345510-4603468eedfb?q=80&w=2070&auto=format&fit=crop' }} 
          style={StyleSheet.absoluteFill}
          resizeMode={FastImage.resizeMode.cover}
       />
       <LinearGradient
          colors={['rgba(0,0,0,0.8)', 'rgba(0,0,0,0.4)', 'transparent']}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 0}}
          style={StyleSheet.absoluteFill}
       />
       <View style={styles.templeContent}>
          <Text style={styles.templeLabel}>TEMPLE COLLECTION</Text>
          <Text style={styles.templeTitle}>Sacred Geometry</Text>
          <Text style={styles.templeDesc}>
            Pure silver idols of Ganesha, Lakshmi, and Krishna. Handcrafted with devotion.
          </Text>
          <TouchableOpacity style={styles.templeButton}>
             <Text style={styles.templeButtonText}>SHOP IDOLS</Text>
          </TouchableOpacity>
       </View>
    </View>
  );

  const renderGiftStore = () => {
    const gifts = [
      { title: "Anniversary", image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=2024&auto=format&fit=crop' },
      { title: "Birthday", image: 'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?q=80&w=1997&auto=format&fit=crop' },
      { title: "Wedding", image: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?q=80&w=2070&auto=format&fit=crop' },
      { title: "Corporate", image: 'https://images.unsplash.com/photo-1525381502421-27e69d94921f?q=80&w=2072&auto=format&fit=crop' },
    ];

    return (
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
           <View>
             <Text style={styles.sectionLabel}>THE GIFT STORE</Text>
             <Text style={styles.sectionTitle}>Unwrap Happiness</Text>
           </View>
           <TouchableOpacity>
             <Text style={styles.seeAllLink}>View All</Text>
           </TouchableOpacity>
        </View>
        <Text style={styles.sectionSubtitle}>Perfectly packaged memories for every occasion.</Text>
        
        <View style={styles.giftGrid}>
           {gifts.map((gift, idx) => (
             <TouchableOpacity key={idx} style={styles.giftCard}>
                <FastImage source={{ uri: gift.image }} style={styles.giftImage} />
                <LinearGradient
                  colors={['transparent', 'rgba(0,0,0,0.8)']}
                  style={StyleSheet.absoluteFill}
                />
                <Text style={styles.giftTitle}>{gift.title}</Text>
             </TouchableOpacity>
           ))}
        </View>
      </View>
    );
  };

  const renderOccasions = () => (
    <View style={styles.sectionContainer}>
      <Text style={[styles.sectionTitle, { paddingHorizontal: SPACING.m }]}>SHOP BY OCCASION</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingLeft: SPACING.m }}>
        {[
          { title: 'Office Wear', image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1888&auto=format&fit=crop' },
          { title: 'Daily Wear', image: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?q=80&w=2070&auto=format&fit=crop' },
          { title: 'Party Wear', image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=2024&auto=format&fit=crop' },
          { title: 'Bridal Silver', image: 'https://images.unsplash.com/photo-1595928607842-84f9547d2086?q=80&w=2070&auto=format&fit=crop' },
          { title: 'Festive', image: 'https://images.unsplash.com/photo-1610127596008-0cc2900045f0?q=80&w=2070&auto=format&fit=crop' }
        ].map((occ, idx) => (
          <TouchableOpacity key={idx} style={styles.occasionCardPremium}>
             <FastImage source={{ uri: occ.image }} style={styles.occasionImageBg} />
             <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)']} style={StyleSheet.absoluteFill} />
             <Text style={styles.occasionTextPremium}>{occ.title}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderProductCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.productCard}
      onPress={() => navigation.navigate('ProductDetail', { productId: item._id })}
    >
      <FastImage 
        source={{ uri: item.jewellery_images?.[0] ? getImageUrl(item.jewellery_images[0]) : 'https://placehold.co/400x400/png?text=No+Image' }} 
        style={styles.productImage}
        resizeMode={FastImage.resizeMode.cover}
      />
      <View style={styles.productDetails}>
        <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.productPrice}>₹ {item.price?.final?.toLocaleString()}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderSpecialCollections = () => (
    <View style={styles.sectionContainer}>
       <Text style={[styles.sectionTitle, { paddingHorizontal: SPACING.m }]}>SPECIAL COLLECTIONS</Text>
       <View style={styles.collectionsGrid}>
          {SPECIAL_COLLECTIONS.map((col, idx) => (
             <TouchableOpacity key={idx} style={styles.collectionItem}>
                <FastImage
                   source={{ uri: col.image }}
                   style={styles.collectionImage}
                />
                <LinearGradient
                  colors={['transparent', 'rgba(0,0,0,0.7)']}
                  style={StyleSheet.absoluteFill}
                />
                <Text style={styles.collectionText}>{col.title}</Text>
             </TouchableOpacity>
          ))}
       </View>
    </View>
  );

  const renderNewsletter = () => (
    <View style={styles.newsletterContainer}>
       <Text style={styles.newsletterTitle}>Join Our Community</Text>
       <Text style={styles.newsletterDesc}>Sign up for exclusive offers, original stories, events and more.</Text>
       <View style={styles.newsletterInputContainer}>
          <Text style={styles.newsletterPlaceholder}>Enter your email address</Text>
          <TouchableOpacity style={styles.newsletterButton}>
             <Text style={styles.newsletterButtonText}>SUBSCRIBE</Text>
          </TouchableOpacity>
       </View>
    </View>
  );



  const [expandedSection, setExpandedSection] = useState(null);

  const FOOTER_SECTIONS = [
    {
      title: 'SHOP',
      links: ['New Arrivals', 'Best Sellers', 'Collections', 'Gift Store']
    },
    {
      title: 'ABOUT RAIYNA',
      links: ['Our Story', 'Artisans', 'Sustainability', 'Press']
    },
    {
      title: 'SUPPORT',
      links: ['Contact Us', 'Shipping & Returns', 'Size Guide', 'FAQ']
    },
    {
      title: 'LEGAL',
      links: ['Privacy Policy', 'Terms of Service', 'Cookie Policy']
    }
  ];

  const toggleSection = (index) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedSection(expandedSection === index ? null : index);
  };

  const renderFooter = () => (
    <View style={styles.footer}>
      <View style={styles.footerBrand}>
         <Text style={styles.logoText}>RAIYNA</Text>
         <Text style={styles.footerTagline}>Timeless Elegance in 925 Silver</Text>
      </View>

      {FOOTER_SECTIONS.map((section, index) => (
        <View key={index} style={styles.accordionItem}>
          <TouchableOpacity 
            style={styles.accordionHeader} 
            onPress={() => toggleSection(index)}
            activeOpacity={0.7}
          >
            <Text style={styles.accordionTitle}>{section.title}</Text>
            {expandedSection === index ? (
               <ChevronUpIcon size={16} color={COLORS.text} />
            ) : (
               <ChevronDownIcon size={16} color={COLORS.text} />
            )}
          </TouchableOpacity>
          {expandedSection === index && (
            <View style={styles.accordionContent}>
              {section.links.map((link, linkIdx) => (
                <TouchableOpacity key={linkIdx} style={styles.footerLinkItem}>
                  <Text style={styles.footerLinkText}>{link}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      ))}

      <View style={styles.trustBadges}>
         <View style={styles.trustBadgeItem}>
             <ShieldCheckIcon size={24} color={COLORS.primary} />
             <Text style={styles.trustText}>Hallmarked</Text>
         </View>
         <View style={styles.trustBadgeItem}>
             <TruckIcon size={24} color={COLORS.primary} />
             <Text style={styles.trustText}>Insured Shipping</Text>
         </View>
         <View style={styles.trustBadgeItem}>
             <ArrowPathIcon size={24} color={COLORS.primary} />
             <Text style={styles.trustText}>7-Day Returns</Text>
         </View>
      </View>
      <Text style={styles.copyright}>© 2024 Raiyna. All rights reserved.</Text>
    </View>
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
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
      {renderHeader()}
      <Animated.ScrollView 
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >
        {renderHero()}
        {renderCategoryChips()}
        
        {/* Trust Badges - Text Only Style */}
        <View style={styles.featuresBar}>
           {['Hallmarked 925', 'Lifetime Plating', '7-Day Returns', 'Insured Ship'].map((feat, idx) => (
             <View key={idx} style={styles.featureItem}>
               <Text style={styles.featureText}>{feat}</Text>
             </View>
           ))}
        </View>

        {/* Refined Trending Essentials */}
        <View style={styles.sectionContainer}>
           <View style={{ alignItems: 'center', marginBottom: 20 }}>
             <Text style={styles.sectionLabel}>CURATED FOR YOU</Text>
             <Text style={styles.sectionTitle}>Trending Essentials</Text>
             <View style={styles.separator} />
           </View>
           <FlatList
              horizontal
              data={products}
              renderItem={renderProductCard}
              keyExtractor={item => item._id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingLeft: SPACING.m }}
           />
        </View>

        {renderTempleBanner()}
        {renderGiftStore()}
        
        {renderFeaturedEditorial()}
        
        {renderOccasions()}
        {renderSpecialCollections()}

        {renderNewsletter()}
        {renderFooter()}

        {/* Bottom padding for Tabs */}
        <View style={{ height: 80 }} /> 
      </Animated.ScrollView>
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
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 50,
    paddingBottom: 15,
    paddingHorizontal: SPACING.m,
  },
  headerLeft: {
    flex: 1,
  },
  logoText: {
    ...FONTS.h2,
    color: COLORS.primary,
    letterSpacing: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    marginLeft: 15,
  },
  heroContainer: {
    width: width,
    height: '100%',
    position: 'relative',
  },
  heroContent: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
  },
  heroButtons: {
    flexDirection: 'column',
    marginTop: 10,
  },
  heroButton: {
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  heroButtonPrimary: {
    backgroundColor: COLORS.primary,
  },
  heroButtonOutline: {
    borderWidth: 1.5,
    borderColor: COLORS.surface,
  },
  heroLabel: {
    ...FONTS.button,
    color: COLORS.surface,
    letterSpacing: 1.5,
    marginBottom: 10,
    opacity: 0.9,
  },
  heroTitle: {
    ...FONTS.h1,
    color: COLORS.surface,
    fontSize: 36,
    lineHeight: 44,
    marginBottom: 10,
  },
  heroSubtitle: {
    ...FONTS.body1,
    color: COLORS.surface,
    marginBottom: 25,
    opacity: 0.9,
  },
  heroButtonTextPrimary: {
    ...FONTS.button,
    color: '#000',
    letterSpacing: 1,
  },
  heroButtonTextOutline: {
    ...FONTS.button,
    color: COLORS.surface,
    letterSpacing: 1,
  },
  chipContainer: {
    marginVertical: 20,
  },
  chipContent: {
    paddingHorizontal: SPACING.m,
  },
  chip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: COLORS.surface,
    borderRadius: 25,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  chipText: {
    ...FONTS.button,
    color: COLORS.secondary,
    textTransform: 'none',
    fontSize: 13,
  },
  editorialContainer: {
    paddingHorizontal: SPACING.m,
    marginBottom: 30,
  },
  editorialCard: {
    height: 400,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    ...SHADOWS.medium,
  },
  editorialContentOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
  },
  editorialButtonOverlay: {
    backgroundColor: COLORS.surface,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  editorialTitleOverlay: {
     ...FONTS.h2,
     color: '#FFF',
     marginBottom: 8,
     textShadowColor: 'rgba(0,0,0,0.5)',
     textShadowOffset: { width: 0, height: 1 },
     textShadowRadius: 3,
  },
  editorialDescOverlay: {
     ...FONTS.body2,
     color: '#EEE',
     marginBottom: 15,
  },
  editorialButtonTextOverlay: {
     ...FONTS.button,
     color: COLORS.secondary,
     fontSize: 12,
  },
  sectionLabel: {
    ...FONTS.button,
    fontSize: 10,
    color: COLORS.primary,
    letterSpacing: 2,
    marginBottom: 4,
  },
  sectionTitle: {
     ...FONTS.h2,
     color: COLORS.secondary,
  },
  sectionSubtitle: {
    ...FONTS.body2,
    color: COLORS.textLight,
    paddingHorizontal: SPACING.m,
    marginBottom: 20,
  },
  seeAllLink: {
    ...FONTS.button,
    fontSize: 12,
    color: COLORS.secondary,
    textDecorationLine: 'underline',
    textTransform: 'none',
  },
  sectionContainer: {
    marginBottom: 35,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: SPACING.m,
    marginBottom: 15,
  },
  separator: {
    width: 60,
    height: 3,
    backgroundColor: COLORS.primary,
    marginTop: 10,
  },
  featuresBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#EFEFEF',
    backgroundColor: '#FAFAFA',
    paddingVertical: 15,
    marginBottom: 30,
  },
  featureItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: '#EFEFEF',
  },
  featureText: {
    ...FONTS.button,
    fontSize: 9,
    color: COLORS.primary,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  templeLabel: {
    ...FONTS.button,
    color: '#D4AF37',
    fontSize: 10,
    letterSpacing: 3,
    marginBottom: 10,
  },
  templeTitle: {
    ...FONTS.h1,
    color: '#FFF',
    fontSize: 36,
    marginBottom: 15,
  },
  templeDesc: {
    ...FONTS.body1,
    color: '#EEE',
    marginBottom: 25,
  },
  templeButtonText: {
    ...FONTS.button,
    color: COLORS.secondary,
    fontSize: 12,
    letterSpacing: 1,
  },
  templeContainer: {
    height: 400,
    width: '100%',
    position: 'relative',
    marginBottom: 40,
  },
  templeContent: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 40,
  },
  templeButton: {
    backgroundColor: COLORS.surface,
    paddingVertical: 12,
    paddingHorizontal: 25,
    alignSelf: 'flex-start',
    borderRadius: 4,
  },
  newsletterContainer: {
    backgroundColor: COLORS.secondary,
    padding: 40,
    alignItems: 'center',
    marginBottom: 20,
  },
  newsletterInputContainer: {
    width: '100%',
    marginTop: 10,
  },
  newsletterPlaceholder: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    color: COLORS.surface,
    padding: 15,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    fontSize: 14,
    marginBottom: 15,
  },
  newsletterButton: {
    backgroundColor: COLORS.primary,
    padding: 15,
    borderRadius: 4,
    alignItems: 'center',
  },
  giftTitle: {
    ...FONTS.h3,
    color: '#FFF',
    zIndex: 1,
  },
  newsletterTitle: {
    ...FONTS.h2,
    color: '#FFF',
    marginBottom: 10,
  },
  newsletterDesc: {
    ...FONTS.body2,
    color: '#AAA',
    textAlign: 'center',
    marginBottom: 25,
  },
  newsletterButtonText: {
    ...FONTS.button,
    color: COLORS.secondary,
    fontSize: 12,
    letterSpacing: 1,
  },
  occasionTextPremium: {
     ...FONTS.h4,
     fontSize: 14,
     color: '#FFF',
     zIndex: 1,
  },
  occasionCardPremium: {
    width: 140,
    height: 180,
    marginRight: 12,
    borderRadius: 8,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    padding: 10,
    position: 'relative',
  },
  occasionImageBg: {
    ...StyleSheet.absoluteFillObject,
  },
  productCard: {
    width: 160,
    marginRight: 15,
  },
  productImage: {
    width: 160,
    height: 200,
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: '#EEE',
  },
  productDetails: {
    paddingHorizontal: 4,
  },
  productName: {
     ...FONTS.body3,
     fontSize: 13,
     color: COLORS.secondary,
     marginBottom: 4,
  },
  productPrice: {
     ...FONTS.body3, // Bold Body
     fontSize: 14,
     color: COLORS.primary,
  },
  collectionText: {
     ...FONTS.h3,
     color: '#FFF',
     fontSize: 16,
     zIndex: 1,
  },
  collectionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.m,
    justifyContent: 'space-between',
  },
  collectionItem: {
    width: '48%',
    height: 160,
    borderRadius: 8,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    padding: 10,
    marginBottom: 12,
    position: 'relative',
  },
  collectionImage: {
    ...StyleSheet.absoluteFillObject,
  },
  footer: {
    padding: SPACING.m,
    backgroundColor: '#F5F5F0',
  },
  trustBadges: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 30,
  },
  trustBadgeItem: {
    alignItems: 'center',
    width: '30%',
  },
  giftImage: {
    ...StyleSheet.absoluteFillObject,
  },
  footerLinkText: {
     ...FONTS.body2,
     color: COLORS.secondary,
     fontWeight: '500',
  },
  trustText: {
     ...FONTS.caption,
     textAlign: 'center',
     marginTop: 8,
     color: COLORS.textLight,
  },
  copyright: {
     ...FONTS.caption,
     textAlign: 'center',
     color: COLORS.textLight,
     marginTop: 10,
  },
  footerBrand: {
    alignItems: 'center',
    marginBottom: 30,
  },
  footerTagline: {
    ...FONTS.caption,
    color: COLORS.textLight,
    letterSpacing: 1.5,
    marginTop: 5,
    textTransform: 'uppercase',
  },
  accordionItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  accordionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 18,
  },
  accordionTitle: {
    ...FONTS.button,
    color: COLORS.secondary,
    fontSize: 12,
  },
  accordionContent: {
    paddingBottom: 15,
  },
  giftGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.m,
    justifyContent: 'space-between',
  },
  giftCard: {
    width: '48%',
    height: 180,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 12,
    justifyContent: 'flex-end',
    padding: 12,
  },
  footerLinkItem: {
    paddingVertical: 8,
  },
  paginationContainer: {
    position: 'absolute',
    bottom: 30,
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
});

export default HomeScreen;
