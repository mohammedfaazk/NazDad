import { Platform } from 'react-native';
import Config from 'react-native-config';

// Use environment variables with fallbacks
const DEV_API_URL = Platform.OS === 'ios' ? 'http://localhost:3000' : 'http://10.0.2.2:3000';
const FALLBACK_PROD_URL = 'https://api.eautospares.com';

export const API_BASE_URL = Config.API_BASE_URL || (__DEV__ ? DEV_API_URL : FALLBACK_PROD_URL);

export const APP_CONFIG = {
  name: 'eAutoSpares',
  version: '1.0.0',
  company: 'EZENTIAL AUTOMARKET INDIA PRIVATE LIMITED',
  supportEmail: 'support@eautospares.com',
  supportPhone: '+91-XXXXXXXXXX',
  website: 'https://eautospares.com',
  privacyPolicy: 'https://eautospares.com/privacy-policy',
  termsOfService: 'https://eautospares.com/terms-of-service',
};

export const CACHE_CONFIG = {
  maxAge: 5 * 60 * 1000, // 5 minutes
  maxSize: 50, // Maximum number of cached items
  storageKey: 'eautospares_cache',
};

export const PAGINATION_CONFIG = {
  defaultPageSize: 20,
  maxPageSize: 100,
};

export const IMAGE_CONFIG = {
  maxWidth: 1024,
  maxHeight: 1024,
  quality: 0.8,
  allowsEditing: true,
  aspect: [4, 3] as [number, number],
};

export const VALIDATION_CONFIG = {
  password: {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: false,
  },
  phone: {
    minLength: 10,
    maxLength: 15,
    allowCountryCode: true,
  },
  otp: {
    length: 6,
    expiryMinutes: 10,
  },
};

export const NOTIFICATION_CONFIG = {
  enablePush: true,
  enableEmail: true,
  enableSMS: false,
  categories: {
    order: 'Order Updates',
    promotion: 'Promotions & Offers',
    product: 'Product Updates',
    account: 'Account Notifications',
  },
};

export const PAYMENT_CONFIG = {
  razorpay: {
    keyId: Config.RAZORPAY_KEY_ID || (__DEV__ ? 'rzp_test_xxxxxxxxxx' : 'rzp_live_xxxxxxxxxx'),
    currency: 'INR',
    timeout: 300, // 5 minutes
  },
  cod: {
    enabled: true,
    minOrderAmount: 500,
    maxOrderAmount: 50000,
    availableStates: ['TN', 'KA', 'AP', 'TG', 'KL'], // Tamil Nadu, Karnataka, etc.
  },
};

export const SHIPPING_CONFIG = {
  freeShippingThreshold: 2000,
  standardShippingCharge: 100,
  expressShippingCharge: 200,
  estimatedDeliveryDays: {
    standard: '5-7',
    express: '2-3',
  },
};

export const ANALYTICS_CONFIG = {
  firebase: {
    enabled: Config.FIREBASE_ANALYTICS_ENABLED === 'true' || !__DEV__,
    debugMode: Config.DEBUG_NETWORK_REQUESTS === 'true' || __DEV__,
  },
  events: {
    productView: 'product_view',
    addToCart: 'add_to_cart',
    purchase: 'purchase',
    search: 'search',
    categoryView: 'category_view',
    brandView: 'brand_view',
    modelView: 'model_view',
  },
};

export const DEEP_LINK_CONFIG = {
  scheme: 'eautospares',
  host: 'app.eautospares.com',
  prefixes: [
    'eautospares://',
    'https://app.eautospares.com',
    'https://eautospares.page.link',
  ],
};

export const FEATURE_FLAGS = {
  enableWishlist: true,
  enableReviews: true,
  enableSocialLogin: true,
  enableBiometricAuth: Config.ENABLE_BIOMETRIC_AUTH === 'true' || true,
  enableOfflineMode: Config.ENABLE_OFFLINE_MODE === 'true' || true,
  enablePushNotifications: Config.ENABLE_PUSH_NOTIFICATIONS === 'true' || true,
  enableLocationServices: Config.ENABLE_LOCATION_SERVICES === 'true' || false,
  enableChatSupport: false,
  enableVideoConsultation: false,
  enableAugmentedReality: false,
};

export const ERROR_MESSAGES = {
  network: 'Network error. Please check your internet connection.',
  server: 'Server error. Please try again later.',
  unauthorized: 'Session expired. Please login again.',
  validation: 'Please check your input and try again.',
  notFound: 'The requested resource was not found.',
  timeout: 'Request timeout. Please try again.',
  unknown: 'An unexpected error occurred. Please try again.',
};

export const SUCCESS_MESSAGES = {
  login: 'Successfully logged in!',
  register: 'Account created successfully!',
  addToCart: 'Item added to cart!',
  removeFromCart: 'Item removed from cart!',
  orderPlaced: 'Order placed successfully!',
  profileUpdated: 'Profile updated successfully!',
  passwordChanged: 'Password changed successfully!',
  emailVerified: 'Email verified successfully!',
};

export const STORAGE_KEYS = {
  authToken: 'authToken',
  refreshToken: 'refreshToken',
  user: 'user',
  cart: 'cart',
  recentSearches: 'recentSearches',
  favorites: 'favorites',
  settings: 'settings',
  onboardingCompleted: 'onboardingCompleted',
  theme: 'theme',
  language: 'language',
};