import { responsiveDimensions, getResponsiveFontSize } from '../utils/responsive';

// Professional color scheme with modern palette
export const colors = {
  // Primary brand colors
  primary: '#FF6B35',        // Modern orange - more vibrant and professional
  primaryLight: '#FF8A65',   // Light variant
  primaryDark: '#E65100',    // Dark variant
  primaryAlpha: 'rgba(255, 107, 53, 0.1)', // Transparent variant
  
  // Secondary colors
  secondary: '#1A1A1A',      // Rich black
  secondaryLight: '#2C2C2C', // Light variant
  secondaryDark: '#000000',  // Pure black
  
  // Accent colors
  accent: '#FFD54F',         // Modern yellow for promotions
  accentLight: '#FFF176',    // Light yellow
  accentDark: '#FFA000',     // Dark yellow
  
  // Text colors with better hierarchy
  text: '#6B7280',           // Cool gray for body text
  textPrimary: '#111827',    // Near black for headings
  textSecondary: '#9CA3AF',  // Light gray for secondary text
  textMuted: '#D1D5DB',      // Very light gray for disabled/muted text
  
  // Background colors
  background: '#FFFFFF',     // Pure white
  backgroundSecondary: '#F9FAFB', // Light gray background
  surface: '#FFFFFF',        // Card/surface white
  surfaceElevated: '#FFFFFF', // Elevated surface
  
  // Border and divider colors
  border: '#E5E7EB',         // Light border
  borderLight: '#F3F4F6',    // Very light border
  divider: '#E5E7EB',        // Same as border for consistency
  
  // Status colors with modern palette
  success: '#10B981',        // Modern green
  successLight: '#34D399',   // Light green
  successDark: '#059669',    // Dark green
  
  warning: '#F59E0B',        // Modern amber
  warningLight: '#FBBF24',   // Light amber
  warningDark: '#D97706',    // Dark amber
  
  error: '#EF4444',          // Modern red
  errorLight: '#F87171',     // Light red
  errorDark: '#DC2626',      // Dark red
  
  info: '#3B82F6',           // Modern blue
  infoLight: '#60A5FA',      // Light blue
  infoDark: '#2563EB',       // Dark blue
  
  // Utility colors
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
  
  // Overlay and shadow colors
  overlay: 'rgba(0, 0, 0, 0.6)',      // Darker overlay for better contrast
  overlayLight: 'rgba(0, 0, 0, 0.3)',  // Light overlay
  shadow: 'rgba(0, 0, 0, 0.08)',       // Subtle shadow
  shadowMedium: 'rgba(0, 0, 0, 0.12)', // Medium shadow
  shadowStrong: 'rgba(0, 0, 0, 0.16)', // Strong shadow
  
  // Interactive states
  disabled: '#D1D5DB',        // Disabled state
  disabledText: '#9CA3AF',    // Disabled text
  placeholder: '#9CA3AF',     // Placeholder text
  focus: '#3B82F6',           // Focus color
  hover: '#F3F4F6',           // Hover background
  pressed: '#E5E7EB',         // Pressed state
  
  // Status indicators
  online: '#10B981',          // Online status
  offline: '#6B7280',         // Offline status
  pending: '#F59E0B',         // Pending status
  
  // Auto parts grade colors
  grade: {
    premium: '#FFD700',       // Gold for premium parts
    standard: '#C0C0C0',      // Silver for standard parts
    basic: '#CD7F32',         // Bronze for basic parts
    oem: '#8B5CF6',           // Purple for OEM parts
    aftermarket: '#06B6D4'    // Cyan for aftermarket parts
  },
  
  // Gradient colors for modern effects
  gradients: {
    primary: ['#FF6B35', '#E65100'],
    secondary: ['#1A1A1A', '#000000'],
    accent: ['#FFD54F', '#FFA000'],
    success: ['#10B981', '#059669'],
    error: ['#EF4444', '#DC2626'],
    info: ['#3B82F6', '#2563EB'],
    warm: ['#FF6B35', '#FFD54F'],
    cool: ['#3B82F6', '#10B981']
  }
};

// Professional typography system with modern scaling
export const typography = {
  fontFamily: {
    regular: 'System',         // System font for consistency
    medium: 'System',          // Medium weight
    semibold: 'System',        // Semibold weight
    bold: 'System',            // Bold weight
    light: 'System',           // Light weight
    mono: 'Menlo'              // Monospace for codes/numbers
  },
  
  fontSize: {
    xs: getResponsiveFontSize(11),      // Extra small text
    sm: getResponsiveFontSize(12),      // Small text (captions)
    base: getResponsiveFontSize(14),    // Base body text
    md: getResponsiveFontSize(16),      // Medium text (subtitles)
    lg: getResponsiveFontSize(18),      // Large text (titles)
    xl: getResponsiveFontSize(20),      // Extra large
    '2xl': getResponsiveFontSize(24),   // Headings
    '3xl': getResponsiveFontSize(30),   // Large headings
    '4xl': getResponsiveFontSize(36),   // Display text
    '5xl': getResponsiveFontSize(48),   // Hero text
    
    // Legacy support (mapped to new scale)
    caption: getResponsiveFontSize(12),
    body: getResponsiveFontSize(14),
    subtitle: getResponsiveFontSize(16),
    title: getResponsiveFontSize(18),
    heading: getResponsiveFontSize(24),
    display: getResponsiveFontSize(32)
  },
  
  fontWeight: {
    thin: '100' as const,         // Ultra light
    extralight: '200' as const,   // Extra light
    light: '300' as const,        // Light
    normal: '400' as const,       // Normal/Regular
    medium: '500' as const,       // Medium
    semibold: '600' as const,     // Semibold
    bold: '700' as const,         // Bold
    extrabold: '800' as const,    // Extra bold
    black: '900' as const,        // Black
    
    // Legacy support
    regular: '400' as const
  },
  
  lineHeight: {
    none: 1.0,          // No line height
    tight: 1.25,        // Tight spacing
    snug: 1.375,        // Snug spacing
    normal: 1.5,        // Normal spacing
    relaxed: 1.625,     // Relaxed spacing
    loose: 2.0,         // Loose spacing
    
    // Specific use cases
    heading: 1.2,       // For headings
    body: 1.6,          // For body text
    caption: 1.4        // For small text
  },
  
  letterSpacing: {
    tighter: -0.05,     // Tighter letter spacing
    tight: -0.025,      // Tight letter spacing
    normal: 0,          // Normal letter spacing
    wide: 0.025,        // Wide letter spacing
    wider: 0.05,        // Wider letter spacing
    widest: 0.1         // Widest letter spacing
  }
};

// Spacing system from responsive dimensions
export const spacing = responsiveDimensions.spacing;

// Component dimensions
export const components = responsiveDimensions.components;

// Modern shadow system with elevation levels
export const shadows = {
  none: {
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
    shadowColor: colors.black
  },
  
  xs: {
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
    shadowColor: colors.black
  },
  
  sm: {
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
    shadowColor: colors.black
  },
  
  md: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 4,
    shadowColor: colors.black
  },
  
  lg: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    shadowColor: colors.black
  },
  
  xl: {
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 16,
    shadowColor: colors.black
  },
  
  '2xl': {
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.22,
    shadowRadius: 24,
    elevation: 24,
    shadowColor: colors.black
  },
  
  // Legacy support
  small: {
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
    shadowColor: colors.black
  },
  medium: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 4,
    shadowColor: colors.black
  },
  large: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    shadowColor: colors.black
  },
  card: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    shadowColor: colors.black
  },
  
  // Special shadow types
  button: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 4,
    shadowColor: colors.primary
  },
  
  floating: {
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 12,
    shadowColor: colors.black
  }
};

// Modern border radius system
export const borderRadius = {
  none: 0,           // No radius
  xs: 2,             // Extra small
  sm: 4,             // Small
  md: 6,             // Medium (default)
  lg: 8,             // Large
  xl: 12,            // Extra large
  '2xl': 16,         // 2x large
  '3xl': 24,         // 3x large
  full: 9999,        // Fully rounded
  
  // Component-specific radii
  button: 8,         // Button radius
  card: 12,          // Card radius
  input: 6,          // Input field radius
  modal: 16,         // Modal radius
  avatar: 9999,      // Avatar (circular)
  badge: 12,         // Badge radius
  
  // Legacy support
  xxl: 24
};

// Modern animation system
export const animations = {
  duration: {
    instant: 0,        // No animation
    fast: 150,         // Fast transitions
    normal: 250,       // Normal transitions
    slow: 350,         // Slow transitions
    slower: 500,       // Very slow transitions
    
    // Specific use cases
    button: 150,       // Button interactions
    modal: 300,        // Modal transitions
    page: 250,         // Page transitions
    tooltip: 150,      // Tooltip animations
    loading: 1000      // Loading animations
  },
  
  easing: {
    linear: 'linear',
    ease: 'ease',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
    
    // Bezier curves for smooth animations
    smooth: [0.25, 0.1, 0.25, 1],
    bounce: [0.68, -0.55, 0.265, 1.55],
    elastic: [0.175, 0.885, 0.32, 1.275]
  },
  
  // Spring configurations for React Native Reanimated
  spring: {
    gentle: {
      damping: 15,
      stiffness: 150,
      mass: 1
    },
    wobbly: {
      damping: 10,
      stiffness: 180,
      mass: 1
    },
    bouncy: {
      damping: 8,
      stiffness: 200,
      mass: 1
    }
  }
};

// Modern component styles for consistent UI
export const commonStyles = {
  // Layout containers
  container: {
    backgroundColor: colors.background,
    flex: 1
  },
  
  safeContainer: {
    backgroundColor: colors.background,
    flex: 1
  },
  
  contentContainer: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md
  },
  
  // Card components
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.card,
    padding: spacing.md,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderLight
  },
  
  elevatedCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.card,
    padding: spacing.lg,
    ...shadows.lg,
    borderWidth: 0
  },
  
  // Button styles
  button: {
    height: components.buttonHeight,
    borderRadius: borderRadius.button,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    ...shadows.button
  },
  
  primaryButton: {
    backgroundColor: colors.primary,
    height: components.buttonHeight,
    borderRadius: borderRadius.button,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    ...shadows.button
  },
  
  secondaryButton: {
    backgroundColor: colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    height: components.buttonHeight,
    borderRadius: borderRadius.button,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg
  },
  
  ghostButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.primary,
    height: components.buttonHeight,
    borderRadius: borderRadius.button,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg
  },
  
  // Input fields
  input: {
    height: components.inputHeight,
    borderRadius: borderRadius.input,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    fontSize: typography.fontSize.base,
    color: colors.textPrimary,
    backgroundColor: colors.surface
  },
  
  focusedInput: {
    borderColor: colors.primary,
    borderWidth: 2,
    ...shadows.sm
  },
  
  // Typography styles
  headingXL: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    lineHeight: typography.lineHeight.heading,
    letterSpacing: typography.letterSpacing.tight
  },
  
  headingLG: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    lineHeight: typography.lineHeight.heading
  },
  
  headingMD: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
    lineHeight: typography.lineHeight.heading
  },
  
  headerTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
    lineHeight: typography.lineHeight.heading
  },
  
  bodyLarge: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.normal,
    color: colors.text,
    lineHeight: typography.lineHeight.body
  },
  
  bodyText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.normal,
    color: colors.text,
    lineHeight: typography.lineHeight.body
  },
  
  bodySmall: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.normal,
    color: colors.textSecondary,
    lineHeight: typography.lineHeight.normal
  },
  
  captionText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.normal,
    color: colors.textSecondary,
    lineHeight: typography.lineHeight.caption
  },
  
  // Interactive states
  pressable: {
    activeOpacity: 0.7
  },
  
  disabled: {
    opacity: 0.5
  },
  
  // List items
  listItem: {
    backgroundColor: colors.surface,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight
  },
  
  // Status indicators
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.badge,
    alignSelf: 'flex-start'
  },
  
  successBadge: {
    backgroundColor: colors.success,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.badge
  },
  
  errorBadge: {
    backgroundColor: colors.error,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.badge
  },
  
  warningBadge: {
    backgroundColor: colors.warning,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.badge
  }
};

// Light theme configuration
export const lightTheme = {
  colors: {
    ...colors,
    background: '#FFFFFF',
    backgroundSecondary: '#F9FAFB',
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    text: '#6B7280',
    textPrimary: '#111827',
    textSecondary: '#9CA3AF',
    border: '#E5E7EB',
    borderLight: '#F3F4F6'
  },
  typography,
  spacing,
  components,
  shadows,
  borderRadius,
  animations,
  commonStyles
};

// Dark theme configuration
export const darkTheme = {
  colors: {
    ...colors,
    // Dark backgrounds
    background: '#0F172A',           // Slate 900
    backgroundSecondary: '#1E293B', // Slate 800
    surface: '#1E293B',             // Slate 800
    surfaceElevated: '#334155',     // Slate 700
    
    // Dark text colors
    text: '#CBD5E1',                // Slate 300
    textPrimary: '#F1F5F9',         // Slate 100
    textSecondary: '#94A3B8',       // Slate 400
    textMuted: '#64748B',           // Slate 500
    
    // Dark borders
    border: '#334155',              // Slate 700
    borderLight: '#475569',         // Slate 600
    divider: '#334155',             // Slate 700
    
    // Adjusted utility colors for dark mode
    disabled: '#64748B',            // Slate 500
    placeholder: '#94A3B8',         // Slate 400
    overlay: 'rgba(0, 0, 0, 0.8)',
    overlayLight: 'rgba(0, 0, 0, 0.5)'
  },
  typography,
  spacing,
  components,
  shadows: {
    ...shadows,
    // Adjusted shadows for dark mode
    card: {
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 6,
      elevation: 0, // Disable elevation in dark mode
      shadowColor: colors.black,
      borderWidth: 1,
      borderColor: '#334155'
    },
    sm: {
      ...shadows.sm,
      shadowOpacity: 0.2,
      borderWidth: 1,
      borderColor: '#334155'
    },
    md: {
      ...shadows.md,
      shadowOpacity: 0.3,
      borderWidth: 1,
      borderColor: '#334155'
    },
    lg: {
      ...shadows.lg,
      shadowOpacity: 0.4,
      borderWidth: 1,
      borderColor: '#334155'
    }
  },
  borderRadius,
  animations,
  commonStyles: {
    ...commonStyles,
    container: {
      backgroundColor: '#0F172A',
      flex: 1
    },
    card: {
      backgroundColor: '#1E293B',
      borderRadius: borderRadius.card,
      padding: spacing.md,
      borderWidth: 1,
      borderColor: '#334155'
    },
    elevatedCard: {
      backgroundColor: '#334155',
      borderRadius: borderRadius.card,
      padding: spacing.lg,
      borderWidth: 1,
      borderColor: '#475569'
    },
    input: {
      ...commonStyles.input,
      backgroundColor: '#1E293B',
      borderColor: '#334155',
      color: '#F1F5F9'
    }
  }
};

// Default export
export default lightTheme;