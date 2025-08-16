/**
 * Jest setup after environment configuration
 * This file is executed after the test environment is set up
 */

import '@testing-library/jest-native/extend-expect';

// Extend Jest matchers
expect.extend({
  toBeWithinRange(received, floor, ceiling) {
    const pass = received >= floor && received <= ceiling;
    if (pass) {
      return {
        message: () =>
          `expected ${received} not to be within range ${floor} - ${ceiling}`,
        pass: true,
      };
    } else {
      return {
        message: () =>
          `expected ${received} to be within range ${floor} - ${ceiling}`,
        pass: false,
      };
    }
  },
  
  toBeValidEmail(received) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const pass = emailRegex.test(received);
    if (pass) {
      return {
        message: () => `expected ${received} not to be a valid email`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be a valid email`,
        pass: false,
      };
    }
  },
  
  toBeValidPhoneNumber(received) {
    const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
    const pass = phoneRegex.test(received);
    if (pass) {
      return {
        message: () => `expected ${received} not to be a valid phone number`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be a valid phone number`,
        pass: false,
      };
    }
  },
});

// Global test helpers
global.testHelpers = {
  // Create mock user
  createMockUser: (overrides = {}) => ({
    id: '123',
    email: 'test@example.com',
    name: 'Test User',
    phone: '+1234567890',
    isVerified: true,
    createdAt: new Date().toISOString(),
    ...overrides,
  }),
  
  // Create mock product
  createMockProduct: (overrides = {}) => ({
    id: 'prod-123',
    name: 'Test Product',
    description: 'Test product description',
    price: 99.99,
    currency: 'INR',
    brand: 'Test Brand',
    model: 'Test Model',
    category: 'Engine Parts',
    images: ['https://example.com/image1.jpg'],
    inStock: true,
    quantity: 10,
    ...overrides,
  }),
  
  // Create mock cart item
  createMockCartItem: (overrides = {}) => ({
    id: 'cart-123',
    productId: 'prod-123',
    quantity: 1,
    price: 99.99,
    product: global.testHelpers.createMockProduct(),
    ...overrides,
  }),
  
  // Create mock order
  createMockOrder: (overrides = {}) => ({
    id: 'order-123',
    userId: '123',
    status: 'pending',
    total: 199.98,
    currency: 'INR',
    items: [
      global.testHelpers.createMockCartItem(),
      global.testHelpers.createMockCartItem({ id: 'cart-124', productId: 'prod-124' }),
    ],
    createdAt: new Date().toISOString(),
    deliveryAddress: {
      street: '123 Test Street',
      city: 'Test City',
      state: 'Test State',
      pincode: '123456',
      country: 'India',
    },
    ...overrides,
  }),
  
  // Wait for async operations
  waitFor: (ms = 0) => new Promise(resolve => setTimeout(resolve, ms)),
  
  // Mock API response
  mockApiResponse: (data, status = 200) => ({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(data),
    text: () => Promise.resolve(JSON.stringify(data)),
  }),
  
  // Mock API error
  mockApiError: (message = 'API Error', status = 500) => {
    const error = new Error(message);
    error.status = status;
    return error;
  },
  
  // Create mock navigation
  createMockNavigation: () => ({
    navigate: jest.fn(),
    goBack: jest.fn(),
    reset: jest.fn(),
    setParams: jest.fn(),
    addListener: jest.fn(),
    removeListener: jest.fn(),
    isFocused: jest.fn(() => true),
    canGoBack: jest.fn(() => true),
    getParent: jest.fn(),
    getState: jest.fn(() => ({})),
    dispatch: jest.fn(),
  }),
  
  // Create mock route
  createMockRoute: (params = {}) => ({
    key: 'test-route',
    name: 'TestScreen',
    params,
  }),
};

// Performance testing helpers
global.performanceHelpers = {
  measureRenderTime: (Component, props = {}) => {
    const start = performance.now();
    render(Component, props);
    const end = performance.now();
    return end - start;
  },
  
  measureAsyncOperation: async (operation) => {
    const start = performance.now();
    await operation();
    const end = performance.now();
    return end - start;
  },
};

// Accessibility testing helpers
global.a11yHelpers = {
  expectToBeAccessible: (element) => {
    expect(element).toHaveAccessibilityRole();
    expect(element).toHaveAccessibilityLabel();
  },
  
  expectToBeNavigable: (element) => {
    expect(element).toHaveAccessibilityRole(['button', 'link', 'tab']);
    expect(element).toHaveAccessibilityLabel();
  },
};

// Network testing helpers
global.networkHelpers = {
  mockNetworkConnected: () => {
    require('@react-native-community/netinfo').fetch.mockResolvedValue({
      isConnected: true,
      type: 'wifi',
      isInternetReachable: true,
    });
  },
  
  mockNetworkDisconnected: () => {
    require('@react-native-community/netinfo').fetch.mockResolvedValue({
      isConnected: false,
      type: 'none',
      isInternetReachable: false,
    });
  },
};

// Store testing helpers
global.storeHelpers = {
  createMockStore: (initialState = {}) => {
    const { configureStore } = require('@reduxjs/toolkit');
    
    // Import your slices
    const authSlice = require('../src/store/slices/authSlice').default;
    const catalogSlice = require('../src/store/slices/catalogSlice').default;
    const cartSlice = require('../src/store/slices/cartSlice').default;
    const orderSlice = require('../src/store/slices/orderSlice').default;
    const uiSlice = require('../src/store/slices/uiSlice').default;
    const vehicleSlice = require('../src/store/slices/vehicleSlice').default;
    
    return configureStore({
      reducer: {
        auth: authSlice,
        catalog: catalogSlice,
        cart: cartSlice,
        orders: orderSlice,
        ui: uiSlice,
        vehicle: vehicleSlice,
      },
      preloadedState: initialState,
      middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
          serializableCheck: false,
        }),
    });
  },
};

// Test cleanup
afterEach(() => {
  // Clear all mocks after each test
  jest.clearAllMocks();
  
  // Reset console spies
  if (global.consoleError) {
    global.consoleError.mockClear();
  }
  if (global.consoleWarn) {
    global.consoleWarn.mockClear();
  }
  
  // Clear fetch mocks
  if (global.fetch && global.fetch.mockClear) {
    global.fetch.mockClear();
  }
});

// Test suite setup
beforeAll(() => {
  // Disable console warnings for tests unless explicitly testing them
  const originalWarn = console.warn;
  console.warn = (...args) => {
    if (args[0]?.includes && args[0].includes('Warning:')) {
      return;
    }
    originalWarn.call(console, ...args);
  };
});

// Error handling for unhandled promises
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Timeout for long-running tests
jest.setTimeout(30000);