import axios from 'axios';
import { API_BASE_URL } from '@/constants/config';
import { ApiResponse, Order, Address } from '@/types';
import { authService } from './authService';

const API_URL = `${API_BASE_URL}/orders`;

interface CreateOrderData {
  items: { sparePartId: string; quantity: number }[];
  shippingAddress: Address;
  paymentMethod: 'razorpay' | 'cod';
  couponCode?: string;
  notes?: string;
}

interface TrackingInfo {
  status: string;
  location: string;
  timestamp: string;
  description: string;
}

interface OrderTracking {
  orderId: string;
  trackingNumber: string;
  currentStatus: string;
  estimatedDelivery: string;
  timeline: TrackingInfo[];
}

class OrderService {
  private async getAuthHeaders() {
    const token = await authService.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  async getOrders(page: number = 1, limit: number = 10): Promise<ApiResponse<{ orders: Order[]; totalPages: number; currentPage: number }>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(API_URL, {
        headers,
        params: { page, limit }
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch orders');
    }
  }

  async getOrderById(orderId: string): Promise<ApiResponse<Order>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${API_URL}/${orderId}`, { headers });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        throw new Error('Order not found');
      }
      throw new Error(error.response?.data?.message || 'Failed to fetch order');
    }
  }

  async createOrder(orderData: CreateOrderData): Promise<ApiResponse<Order>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.post(API_URL, orderData, { headers });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 400) {
        throw new Error(error.response.data?.message || 'Invalid order data');
      }
      if (error.response?.status === 409) {
        throw new Error('Some items are out of stock');
      }
      throw new Error(error.response?.data?.message || 'Failed to create order');
    }
  }

  async updateOrderStatus(orderId: string, status: string): Promise<ApiResponse<Order>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.patch(`${API_URL}/${orderId}/status`, {
        status
      }, { headers });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        throw new Error('Order not found');
      }
      if (error.response?.status === 403) {
        throw new Error('Not authorized to update this order');
      }
      throw new Error(error.response?.data?.message || 'Failed to update order status');
    }
  }

  async cancelOrder(orderId: string, reason?: string): Promise<ApiResponse<Order>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.post(`${API_URL}/${orderId}/cancel`, {
        reason
      }, { headers });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        throw new Error('Order not found');
      }
      if (error.response?.status === 400) {
        throw new Error(error.response.data?.message || 'Order cannot be cancelled');
      }
      throw new Error(error.response?.data?.message || 'Failed to cancel order');
    }
  }

  async returnOrder(orderId: string, items: { orderItemId: string; reason: string }[]): Promise<ApiResponse<{ message: string; returnRequestId: string }>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.post(`${API_URL}/${orderId}/return`, {
        items
      }, { headers });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        throw new Error('Order not found');
      }
      if (error.response?.status === 400) {
        throw new Error(error.response.data?.message || 'Return not allowed for this order');
      }
      throw new Error(error.response?.data?.message || 'Failed to process return request');
    }
  }

  async getOrderTracking(orderId: string): Promise<ApiResponse<OrderTracking>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${API_URL}/${orderId}/tracking`, { headers });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        throw new Error('Order not found or tracking not available');
      }
      throw new Error(error.response?.data?.message || 'Failed to fetch tracking information');
    }
  }

  async getOrderInvoice(orderId: string): Promise<Blob> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${API_URL}/${orderId}/invoice`, {
        headers,
        responseType: 'blob'
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        throw new Error('Order not found or invoice not available');
      }
      throw new Error(error.response?.data?.message || 'Failed to download invoice');
    }
  }

  async reorderItems(orderId: string): Promise<ApiResponse<{ message: string; unavailableItems?: string[] }>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.post(`${API_URL}/${orderId}/reorder`, {}, { headers });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        throw new Error('Order not found');
      }
      throw new Error(error.response?.data?.message || 'Failed to reorder items');
    }
  }

  async rateOrder(orderId: string, rating: number, review?: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.post(`${API_URL}/${orderId}/rate`, {
        rating,
        review
      }, { headers });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        throw new Error('Order not found');
      }
      if (error.response?.status === 400) {
        throw new Error(error.response.data?.message || 'Invalid rating');
      }
      throw new Error(error.response?.data?.message || 'Failed to submit rating');
    }
  }

  async getOrderStatistics(): Promise<ApiResponse<{
    totalOrders: number;
    totalSpent: number;
    statusBreakdown: Record<string, number>;
    recentOrders: Order[];
  }>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${API_URL}/statistics`, { headers });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch order statistics');
    }
  }
}

export const orderService = new OrderService();