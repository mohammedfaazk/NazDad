import axios from 'axios';
import { API_BASE_URL } from '@/constants/config';
import { ApiResponse, CartItem, SparePart } from '@/types';
import { authService } from './authService';

const API_URL = `${API_BASE_URL}/cart`;

interface CartResponse {
  items: (CartItem & { sparePart: SparePart })[];
  totalItems: number;
  totalAmount: number;
  summary: {
    subtotal: number;
    tax: number;
    shipping: number;
    discount: number;
    total: number;
  };
}

class CartService {
  private async getAuthHeaders() {
    const token = await authService.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  async getCart(): Promise<ApiResponse<(CartItem & { sparePart: SparePart })[]>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(API_URL, { headers });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch cart');
    }
  }

  async addToCart(sparePartId: string, quantity: number): Promise<ApiResponse<CartItem & { sparePart: SparePart }>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.post(`${API_URL}/add`, {
        sparePartId,
        quantity
      }, { headers });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 400) {
        throw new Error(error.response.data?.message || 'Invalid request');
      }
      if (error.response?.status === 404) {
        throw new Error('Product not found or unavailable');
      }
      if (error.response?.status === 409) {
        throw new Error('Insufficient stock available');
      }
      throw new Error(error.response?.data?.message || 'Failed to add item to cart');
    }
  }

  async updateCartItem(itemId: string, quantity: number): Promise<ApiResponse<CartItem & { sparePart: SparePart }>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.put(`${API_URL}/items/${itemId}`, {
        quantity
      }, { headers });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 400) {
        throw new Error(error.response.data?.message || 'Invalid quantity');
      }
      if (error.response?.status === 404) {
        throw new Error('Cart item not found');
      }
      if (error.response?.status === 409) {
        throw new Error('Insufficient stock available');
      }
      throw new Error(error.response?.data?.message || 'Failed to update cart item');
    }
  }

  async removeFromCart(itemId: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.delete(`${API_URL}/items/${itemId}`, { headers });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        throw new Error('Cart item not found');
      }
      throw new Error(error.response?.data?.message || 'Failed to remove item from cart');
    }
  }

  async clearCart(): Promise<ApiResponse<{ message: string }>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.delete(`${API_URL}/clear`, { headers });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to clear cart');
    }
  }

  async getCartSummary(): Promise<ApiResponse<CartResponse['summary']>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${API_URL}/summary`, { headers });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch cart summary');
    }
  }

  async applyCoupon(couponCode: string): Promise<ApiResponse<{ discount: number; message: string }>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.post(`${API_URL}/coupon`, {
        couponCode
      }, { headers });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 400) {
        throw new Error(error.response.data?.message || 'Invalid coupon code');
      }
      if (error.response?.status === 410) {
        throw new Error('Coupon has expired');
      }
      throw new Error(error.response?.data?.message || 'Failed to apply coupon');
    }
  }

  async removeCoupon(): Promise<ApiResponse<{ message: string }>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.delete(`${API_URL}/coupon`, { headers });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to remove coupon');
    }
  }

  async validateCart(): Promise<ApiResponse<{ valid: boolean; issues?: string[] }>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${API_URL}/validate`, { headers });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to validate cart');
    }
  }

  async saveForLater(itemId: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.post(`${API_URL}/items/${itemId}/save-for-later`, {}, { headers });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to save item for later');
    }
  }

  async moveToCart(itemId: string): Promise<ApiResponse<CartItem & { sparePart: SparePart }>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.post(`${API_URL}/items/${itemId}/move-to-cart`, {}, { headers });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to move item to cart');
    }
  }

  async getSavedItems(): Promise<ApiResponse<(CartItem & { sparePart: SparePart })[]>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${API_URL}/saved-items`, { headers });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch saved items');
    }
  }

  async applyPromoCode(promoCode: string): Promise<ApiResponse<{ promoCode: string; discount: number }>> {
    const result = await this.applyCoupon(promoCode);
    return {
      ...result,
      data: result.data ? { promoCode, discount: result.data.discount } : undefined
    };
  }

  async removePromoCode(): Promise<ApiResponse<{ message: string }>> {
    return this.removeCoupon();
  }
}

export const cartService = new CartService();