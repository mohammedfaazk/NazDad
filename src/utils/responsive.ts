import { Dimensions, PixelRatio } from 'react-native';

const { width, height } = Dimensions.get('window');

// Base dimensions (iPhone X)
const BASE_WIDTH = 375;
const BASE_HEIGHT = 812;

// Calculate responsive scale
export const scale = width / BASE_WIDTH;
export const verticalScale = height / BASE_HEIGHT;
export const moderateScale = (size: number, factor = 0.5) =>
  size + (scale - 1) * factor;

// Device type detection
export const isTablet = width >= 768;
export const isSmallPhone = width <= 375;
export const isLargePhone = width >= 415;

// Responsive breakpoints
export const breakpoints = {
  small: 320,   // Small phones
  medium: 375,  // Standard phones  
  large: 414,   // Large phones
  tablet: 768,  // Tablets
  desktop: 1024 // Desktop (for future web support)
};

// Get current breakpoint
export const getCurrentBreakpoint = () => {
  if (width <= breakpoints.small) return 'small';
  if (width <= breakpoints.medium) return 'medium';
  if (width <= breakpoints.large) return 'large';
  if (width <= breakpoints.tablet) return 'tablet';
  return 'desktop';
};

// Responsive dimensions
export const responsiveDimensions = {
  // Spacing system
  spacing: {
    xs: moderateScale(4),
    sm: moderateScale(8),
    md: moderateScale(16),
    lg: moderateScale(24),
    xl: moderateScale(32),
    xxl: moderateScale(48)
  },

  // Typography scale
  typography: {
    caption: moderateScale(12),
    body: moderateScale(14),
    subtitle: moderateScale(16),
    title: moderateScale(18),
    heading: moderateScale(24),
    display: moderateScale(32)
  },

  // Component sizes
  components: {
    headerHeight: isTablet ? moderateScale(120) : moderateScale(90),
    tabBarHeight: isTablet ? moderateScale(80) : moderateScale(60),
    buttonHeight: moderateScale(48),
    inputHeight: moderateScale(44),
    cardRadius: moderateScale(12),
    iconSize: moderateScale(24),
    avatarSize: moderateScale(40),
    touchTarget: 44, // Minimum touch target (fixed)
  },

  // Grid system
  grid: {
    columns: {
      mobile: 2,
      tablet: isTablet ? 3 : 2,
      landscape: isTablet ? 4 : 3
    },
    gutter: moderateScale(8),
    margin: isTablet ? moderateScale(32) : moderateScale(16)
  }
};

// Helper function to get responsive value based on screen size
export const getResponsiveValue = (small: number, medium?: number, large?: number, tablet?: number) => {
  const currentBreakpoint = getCurrentBreakpoint();
  
  switch (currentBreakpoint) {
    case 'small':
      return small;
    case 'medium':
      return medium || small;
    case 'large':
      return large || medium || small;
    case 'tablet':
      return tablet || large || medium || small;
    default:
      return tablet || large || medium || small;
  }
};

// Responsive width calculation for grid items
export const getGridItemWidth = (columns: number, gutter: number = responsiveDimensions.grid.gutter) => {
  const totalGutter = gutter * (columns - 1);
  const availableWidth = width - (responsiveDimensions.grid.margin * 2) - totalGutter;
  return availableWidth / columns;
};

// Screen dimension helpers
export const screenData = {
  width,
  height,
  scale,
  verticalScale,
  isTablet,
  isSmallPhone,
  isLargePhone,
  aspectRatio: width / height,
  isLandscape: width > height,
  isPortrait: height > width,
  statusBarHeight: PixelRatio.get() > 2 ? 44 : 20, // Estimate for iOS notch
  bottomTabHeight: isTablet ? 80 : 60,
  pixelRatio: PixelRatio.get(),
  fontScale: PixelRatio.getFontScale()
};

// Responsive style helper
export const createResponsiveStyle = (baseStyle: any, responsiveOverrides: any = {}) => {
  const currentBreakpoint = getCurrentBreakpoint();
  return {
    ...baseStyle,
    ...responsiveOverrides[currentBreakpoint]
  };
};

// Safe area helpers (for devices with notches)
export const getSafeAreaInset = () => {
  // This would typically come from react-native-safe-area-context
  // For now, providing estimates
  const hasNotch = screenData.statusBarHeight > 20;
  
  return {
    top: hasNotch ? 44 : 20,
    bottom: hasNotch ? 34 : 0,
    left: 0,
    right: 0
  };
};

// Responsive font size with accessibility support
export const getResponsiveFontSize = (size: number) => {
  const scaledSize = moderateScale(size);
  const maxScale = 1.3; // Maximum scale for accessibility
  const minScale = 0.8; // Minimum scale for accessibility
  
  return Math.min(Math.max(scaledSize * screenData.fontScale, scaledSize * minScale), scaledSize * maxScale);
};

export default {
  scale,
  verticalScale,
  moderateScale,
  isTablet,
  isSmallPhone,
  isLargePhone,
  breakpoints,
  getCurrentBreakpoint,
  responsiveDimensions,
  getResponsiveValue,
  getGridItemWidth,
  screenData,
  createResponsiveStyle,
  getSafeAreaInset,
  getResponsiveFontSize
};