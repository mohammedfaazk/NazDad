import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Brand, CarModel, SparePart, FilterOptions } from '@/types';
import { catalogService } from '@/services/catalogService';

interface CatalogState {
  brands: Brand[];
  models: CarModel[];
  spareParts: SparePart[];
  searchResults: SparePart[];
  selectedBrand: Brand | null;
  selectedModel: CarModel | null;
  selectedPart: SparePart | null;
  filters: FilterOptions;
  loading: boolean;
  searchLoading: boolean;
  error: string | null;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

const initialState: CatalogState = {
  brands: [],
  models: [],
  spareParts: [],
  searchResults: [],
  selectedBrand: null,
  selectedModel: null,
  selectedPart: null,
  filters: {
    priceRange: { min: 0, max: 50000 },
    availability: ['in_stock'],
    categories: [],
    sortBy: 'name',
    sortOrder: 'asc',
  },
  loading: false,
  searchLoading: false,
  error: null,
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 20,
  },
};

export const fetchBrands = createAsyncThunk('catalog/fetchBrands', async () => {
  const response = await catalogService.getBrands();
  return response.data;
});

export const fetchModels = createAsyncThunk(
  'catalog/fetchModels',
  async (brandId: string) => {
    const response = await catalogService.getModels(brandId);
    return response.data;
  }
);

export const fetchSpareParts = createAsyncThunk(
  'catalog/fetchSpareParts',
  async (params: {
    brandId?: string;
    modelId?: string;
    filters?: Partial<FilterOptions>;
    page?: number;
  }) => {
    const response = await catalogService.getSpareParts(params);
    return response.data;
  }
);

export const searchSpareParts = createAsyncThunk(
  'catalog/searchSpareParts',
  async (query: string) => {
    const response = await catalogService.searchSpareParts(query);
    return response.data;
  }
);

export const fetchSparePartDetails = createAsyncThunk(
  'catalog/fetchSparePartDetails',
  async (sparePartId: string) => {
    const response = await catalogService.getSparePartDetails(sparePartId);
    return response.data;
  }
);

const catalogSlice = createSlice({
  name: 'catalog',
  initialState,
  reducers: {
    setSelectedBrand: (state, action: PayloadAction<Brand | null>) => {
      state.selectedBrand = action.payload;
      state.selectedModel = null;
      state.models = [];
      state.spareParts = [];
    },
    setSelectedModel: (state, action: PayloadAction<CarModel | null>) => {
      state.selectedModel = action.payload;
      state.spareParts = [];
    },
    setSelectedPart: (state, action: PayloadAction<SparePart | null>) => {
      state.selectedPart = action.payload;
    },
    updateFilters: (state, action: PayloadAction<Partial<FilterOptions>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearBrands: (state) => {
      state.brands = [];
    },
    clearSpareParts: (state) => {
      state.spareParts = [];
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.pagination.currentPage = action.payload;
    },
    clearSearchResults: (state) => {
      state.searchResults = [];
    },
    clearModels: (state) => {
      state.models = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBrands.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBrands.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.brands = action.payload;
        }
      })
      .addCase(fetchBrands.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch brands';
      })
      .addCase(fetchModels.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchModels.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.models = action.payload;
        }
      })
      .addCase(fetchModels.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch models';
      })
      .addCase(fetchSpareParts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSpareParts.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.spareParts = action.payload.items;
          state.pagination = {
            currentPage: action.payload.currentPage,
            totalPages: action.payload.totalPages,
            totalItems: action.payload.totalItems,
            itemsPerPage: action.payload.itemsPerPage,
          };
        }
      })
      .addCase(fetchSpareParts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch spare parts';
      })
      .addCase(searchSpareParts.pending, (state) => {
        state.searchLoading = true;
        state.error = null;
      })
      .addCase(searchSpareParts.fulfilled, (state, action) => {
        state.searchLoading = false;
        if (action.payload) {
          state.searchResults = action.payload;
        }
      })
      .addCase(searchSpareParts.rejected, (state, action) => {
        state.searchLoading = false;
        state.error = action.error.message || 'Search failed';
      })
      .addCase(fetchSparePartDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSparePartDetails.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.selectedPart = action.payload;
        }
      })
      .addCase(fetchSparePartDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch spare part details';
      });
  },
});

export const {
  setSelectedBrand,
  setSelectedModel,
  setSelectedPart,
  updateFilters,
  resetFilters,
  clearError,
  clearBrands,
  clearSpareParts,
  setPage,
  clearSearchResults,
  clearModels,
} = catalogSlice.actions;

export default catalogSlice.reducer;