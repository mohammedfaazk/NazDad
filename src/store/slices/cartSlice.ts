import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { CartItem, SparePart } from '@/types';
import { cartService } from '@/services/cartService';

interface CartState {
  items: (CartItem & { sparePart: SparePart })[];
  selectedItems: string[];
  totalItems: number;
  totalAmount: number;
  total: number;
  subtotal: number;
  discount: number;
  promoCode: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: CartState = {
  items: [],
  selectedItems: [],
  totalItems: 0,
  totalAmount: 0,
  total: 0,
  subtotal: 0,
  discount: 0,
  promoCode: null,
  loading: false,
  error: null,
};

export const fetchCart = createAsyncThunk('cart/fetchCart', async () => {
  const response = await cartService.getCart();
  return response.data;
});

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async (params: { sparePartId: string; quantity: number }) => {
    const response = await cartService.addToCart(params.sparePartId, params.quantity);
    return response.data;
  }
);

export const updateCartItem = createAsyncThunk(
  'cart/updateCartItem',
  async (params: { itemId: string; quantity: number }) => {
    const response = await cartService.updateCartItem(params.itemId, params.quantity);
    return response.data;
  }
);

export const removeFromCart = createAsyncThunk(
  'cart/removeFromCart',
  async (itemId: string) => {
    await cartService.removeFromCart(itemId);
    return itemId;
  }
);

export const clearCart = createAsyncThunk('cart/clearCart', async () => {
  await cartService.clearCart();
});

export const updateCartItemQuantity = createAsyncThunk(
  'cart/updateCartItemQuantity',
  async (params: { itemId: string; quantity: number }) => {
    const response = await cartService.updateCartItem(params.itemId, params.quantity);
    return response.data;
  }
);

export const applyPromoCode = createAsyncThunk(
  'cart/applyPromoCode',
  async (promoCode: string) => {
    const response = await cartService.applyPromoCode(promoCode);
    return response.data;
  }
);

export const removePromoCode = createAsyncThunk(
  'cart/removePromoCode',
  async () => {
    const response = await cartService.removePromoCode();
    return response.data;
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    calculateTotals: (state) => {
      state.totalItems = state.items.reduce((total, item) => total + item.quantity, 0);
      state.subtotal = state.items.reduce(
        (total, item) => total + (item.sparePart.discountPrice || item.sparePart.price) * item.quantity,
        0
      );
      state.totalAmount = state.subtotal - state.discount;
      state.total = state.totalAmount;
    },
    clearError: (state) => {
      state.error = null;
    },
    selectCartItem: (state, action: PayloadAction<string>) => {
      const itemId = action.payload;
      const index = state.selectedItems.indexOf(itemId);
      if (index > -1) {
        state.selectedItems.splice(index, 1);
      } else {
        state.selectedItems.push(itemId);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.items = action.payload;
        }
        cartSlice.caseReducers.calculateTotals(state);
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch cart';
      })
      .addCase(addToCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          const existingItem = state.items.find(item => item.sparePartId === action.payload!.sparePartId);
          if (existingItem) {
            existingItem.quantity += action.payload.quantity;
          } else {
            state.items.push(action.payload);
          }
        }
        cartSlice.caseReducers.calculateTotals(state);
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to add item to cart';
      })
      .addCase(updateCartItem.fulfilled, (state, action) => {
        if (action.payload) {
          const item = state.items.find(item => item.id === action.payload!.id);
          if (item) {
            item.quantity = action.payload.quantity;
          }
        }
        cartSlice.caseReducers.calculateTotals(state);
      })
      .addCase(removeFromCart.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item.id !== action.payload);
        cartSlice.caseReducers.calculateTotals(state);
      })
      .addCase(clearCart.fulfilled, (state) => {
        state.items = [];
        state.totalItems = 0;
        state.totalAmount = 0;
        state.total = 0;
        state.subtotal = 0;
        state.discount = 0;
        state.promoCode = null;
      })
      .addCase(updateCartItemQuantity.fulfilled, (state, action) => {
        if (action.payload) {
          const item = state.items.find(item => item.id === action.payload!.id);
          if (item) {
            item.quantity = action.payload.quantity;
          }
        }
        cartSlice.caseReducers.calculateTotals(state);
      })
      .addCase(applyPromoCode.fulfilled, (state, action) => {
        if (action.payload) {
          state.promoCode = action.payload.promoCode;
          state.discount = action.payload.discount;
        }
        cartSlice.caseReducers.calculateTotals(state);
      })
      .addCase(removePromoCode.fulfilled, (state) => {
        state.promoCode = null;
        state.discount = 0;
        cartSlice.caseReducers.calculateTotals(state);
      });
  },
});

export const { calculateTotals, clearError, selectCartItem } = cartSlice.actions;

// Aliases for compatibility with existing code
export const updateQuantity = updateCartItemQuantity;

export default cartSlice.reducer;