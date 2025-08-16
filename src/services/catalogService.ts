import axios from 'axios';
import { API_BASE_URL } from '@/constants/config';
import { ApiResponse, Brand, CarModel, SparePart, FilterOptions } from '@/types';
import { authService } from './authService';

const API_URL = `${API_BASE_URL}`;

interface PaginatedResponse<T> {
  items: T[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
}

class CatalogService {
  private async getAuthHeaders() {
    const token = await authService.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  async getBrands(): Promise<ApiResponse<Brand[]>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${API_URL}/brands`, { headers });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch brands');
    }
  }

  async getBrandById(brandId: string): Promise<ApiResponse<Brand>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${API_URL}/brands/${brandId}`, { headers });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch brand');
    }
  }

  async getModels(brandId: string): Promise<ApiResponse<CarModel[]>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${API_URL}/models`, {
        headers,
        params: { brandId }
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch models');
    }
  }

  async getModelById(modelId: string): Promise<ApiResponse<CarModel>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${API_URL}/models/${modelId}`, { headers });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch model');
    }
  }

  async getSpareParts(params: {
    brandId?: string;
    modelId?: string;
    categoryId?: string;
    filters?: Partial<FilterOptions>;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<PaginatedResponse<SparePart>>> {
    try {
      const headers = await this.getAuthHeaders();
      const queryParams = {
        ...params,
        page: params.page || 1,
        limit: params.limit || 20,
      };

      if (params.filters) {
        Object.assign(queryParams, {
          minPrice: params.filters.priceRange?.min,
          maxPrice: params.filters.priceRange?.max,
          availability: params.filters.availability?.join(','),
          categories: params.filters.categories?.join(','),
          sortBy: params.filters.sortBy,
          sortOrder: params.filters.sortOrder,
        });
      }

      const response = await axios.get(`${API_URL}/spare-parts`, {
        headers,
        params: queryParams
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch spare parts');
    }
  }

  async getSparePartById(sparePartId: string): Promise<ApiResponse<SparePart>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${API_URL}/spare-parts/${sparePartId}`, { headers });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch spare part');
    }
  }

  async getSparePartDetails(sparePartId: string): Promise<ApiResponse<SparePart>> {
    return this.getSparePartById(sparePartId);
  }

  async searchSpareParts(query: string, filters?: Partial<FilterOptions>): Promise<ApiResponse<SparePart[]>> {
    try {
      const headers = await this.getAuthHeaders();
      const params: any = { q: query };

      if (filters) {
        Object.assign(params, {
          minPrice: filters.priceRange?.min,
          maxPrice: filters.priceRange?.max,
          availability: filters.availability?.join(','),
          categories: filters.categories?.join(','),
          sortBy: filters.sortBy,
          sortOrder: filters.sortOrder,
        });
      }

      const response = await axios.get(`${API_URL}/spare-parts/search`, {
        headers,
        params
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Search failed');
    }
  }

  async getFeaturedSpareParts(): Promise<ApiResponse<SparePart[]>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${API_URL}/spare-parts/featured`, { headers });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch featured parts');
    }
  }

  async getPopularSpareParts(): Promise<ApiResponse<SparePart[]>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${API_URL}/spare-parts/popular`, { headers });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch popular parts');
    }
  }

  async getRecommendedSpareParts(sparePartId: string): Promise<ApiResponse<SparePart[]>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${API_URL}/spare-parts/${sparePartId}/recommended`, { headers });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch recommendations');
    }
  }

  async getCategories(): Promise<ApiResponse<any[]>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${API_URL}/categories`, { headers });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch categories');
    }
  }

  async incrementViewCount(sparePartId: string): Promise<void> {
    try {
      const headers = await this.getAuthHeaders();
      await axios.post(`${API_URL}/spare-parts/${sparePartId}/view`, {}, { headers });
    } catch (error) {
      console.warn('Failed to increment view count:', error);
    }
  }

  async checkCompatibility(sparePartId: string, carModelId: string): Promise<ApiResponse<{ compatible: boolean; notes?: string }>> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${API_URL}/spare-parts/${sparePartId}/compatibility/${carModelId}`, { headers });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to check compatibility');
    }
  }
}

export const catalogService = new CatalogService();