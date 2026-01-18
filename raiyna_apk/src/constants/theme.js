export const COLORS = {
  primary: '#D4AF37', // Gold
  primaryLight: '#F3E5AB', // Vanilla/Cream Gold
  secondary: '#1A1A1A', // Soft Black
  background: '#FFFFF0', // Ivory
  surface: '#FFFFFF', // Pure White
  card: '#F9F9F9',
  ivory: '#FFFFF0',
  charcoal: '#36454F',
  text: '#1F2937', // Dark Gray text
  textLight: '#6B7280', // Light Gray text
  accent: '#800020', // Burgundy (Subtle luxury)
  border: '#E5E7EB',
  success: '#10B981',
  error: '#EF4444',
};

export const SPACING = {
  xs: 4,
  s: 8,
  m: 16,
  l: 24,
  xl: 32,
  xxl: 48,
};

export const FONTS = {
  // Headings - Playfair Display (Serif)
  h1: { fontFamily: 'PlayfairDisplay-Bold', fontSize: 32, lineHeight: 40, letterSpacing: 0.5 },
  h2: { fontFamily: 'PlayfairDisplay-Bold', fontSize: 24, lineHeight: 32, letterSpacing: 0.5 },
  h3: { fontFamily: 'PlayfairDisplay-Bold', fontSize: 20, lineHeight: 28 },
  h4: { fontFamily: 'PlayfairDisplay-Regular', fontSize: 18, lineHeight: 26 },

  // Body - Lato (Sans-Serif)
  body1: { fontFamily: 'Lato-Regular', fontSize: 16, lineHeight: 24 },
  body2: { fontFamily: 'Lato-Regular', fontSize: 14, lineHeight: 22 },
  body3: { fontFamily: 'Lato-Bold', fontSize: 14, lineHeight: 22 },
  caption: { fontFamily: 'Lato-Regular', fontSize: 12, lineHeight: 18 },
  button: { fontFamily: 'Lato-Bold', fontSize: 14, textTransform: 'uppercase', letterSpacing: 1 },
};

export const SHADOWS = {
  light: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3.84,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 5.46,
    elevation: 4,
  },
};
