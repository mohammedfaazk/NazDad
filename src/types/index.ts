export interface Brand {
  id: string;
  name: string;
  description?: string;
  logo: string;
  modelsCount?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CarModel {
  id: string;
  brandId: string;
  name: string;
  year: number;
  imageUrl: string;
  variant?: string;
  engine?: string;
  partsCount?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Type alias for backward compatibility
export type Model = CarModel;

export interface SparePart {
  id: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  originalPrice?: number;
  images: string[];
  category: string;
  subCategory: string;
  brandId: string;
  modelId: string;
  brand?: string; // Brand name for display purposes
  model?: string; // Model name for display purposes
  partNumber: string;
  availability: 'in_stock' | 'out_of_stock' | 'limited';
  specifications: Record<string, any>;
  rating?: number;
  salesCount?: number;
  inStock?: boolean;
  stock?: number;
  reviewCount?: number;
  features?: string[];
  reviews?: any[];
  compatibility?: any[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  phone: string;
  name: string;
  firstName?: string;
  lastName?: string;
  address?: Address;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  name?: string;
  address?: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  phone?: string;
  isDefault: boolean;
}

export interface CartItem {
  id: string; // Cart item ID
  sparePartId: string; // Reference to the spare part
  quantity: number;
  price: number;
  name?: string;
  image?: string;
  partNumber?: string;
  addedAt: string;
}

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  userId: string;
  orderNumber?: string;
  orderDate?: string;
  items: OrderItem[];
  totalAmount: number;
  total?: number;
  subtotal?: number;
  discount?: number;
  tax?: number;
  status: OrderStatus;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentMethod: 'razorpay' | 'cod';
  shippingAddress: Address;
  deliveryAddress?: Address;
  trackingNumber?: string;
  statusHistory?: any[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  sparePartId: string;
  name?: string;
  image?: string;
  partNumber?: string;
  quantity: number;
  price: number;
  total?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface NavigationParams extends Record<string, object | undefined> {
  Home: undefined;
  MainTabs: undefined;
  BrandsList: undefined;
  ModelsList: { brandId: string; brandName: string };
  SparePartsList: { brandId: string; modelId: string; modelName: string; brandName?: string; year?: number };
  SparePartDetail: { sparePartId: string; partId?: string; brandName?: string; modelName?: string };
  Cart: undefined;
  Profile: undefined;
  Orders: undefined;
  OrderDetail: { orderId: string };
  Auth: undefined;
  Login: undefined;
  Register: undefined;
  Search: undefined;
  Checkout: { items: any[]; total: number };
  EditProfile: undefined;
  MyGarage: undefined;
  Addresses: undefined;
  PaymentMethods: undefined;
  Wishlist: undefined;
  MyReviews: undefined;
  Help: undefined;
  Privacy: undefined;
  Terms: undefined;
  About: undefined;
}

// Navigation type helpers
export type RootStackParamList = NavigationParams;

export interface FilterOptions {
  priceRange: {
    min: number;
    max: number;
  };
  availability: ('in_stock' | 'out_of_stock' | 'limited')[];
  categories: string[];
  sortBy: 'name' | 'price' | 'popularity' | 'newest';
  sortOrder: 'asc' | 'desc';
}